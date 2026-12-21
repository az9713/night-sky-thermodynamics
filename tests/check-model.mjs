import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const src=html.match(/<script>([\s\S]+)<\/script>/)[1];
const values={'spec-weather':['clear','humid','cloud'],'spec-pred':['gray','selective','same'],'dew-scenario':['base','cloud','wind','humid','distance','swap'],'dew-pred':['A','B','both','none'],'time-scenario':['sun','none','reverse','breeze'],'time-pred':['yes','no']};
const nodes={};
const tests=['dawn','wipe','swap','measure','sun','air','cloud'].map(value=>({value,checked:['dawn','wipe','swap','measure','cloud'].includes(value),parentElement:{textContent:value}}));
function node(id){
 if(nodes[id])return nodes[id];
 let o={hidden:true,disabled:false,innerHTML:'',textContent:'',events:{},addEventListener(ev,fn){this.events[ev]=fn},click(){this.events.click?.()},querySelectorAll(sel){if(id==='design-list')return sel.includes(':checked')?tests.filter(t=>t.checked):tests;return this.buttons||[]}};
 if(values[id])o.buttons=values[id].map(value=>({dataset:{value},pressed:false,events:{},setAttribute(k,v){this.pressed=v==='true'},addEventListener(e,fn){this.events[e]=fn},click(){this.events.click?.()}}));
 nodes[id]=o;return o;
}
const context=vm.createContext({document:{getElementById:node},console});
vm.runInContext(src,context);
const run=code=>vm.runInContext(code,context);
function click(group,value){node(group).buttons.find(b=>b.dataset.value===value).click()}
function reveal(prefix){assert.equal(node(prefix+'-run').disabled,false);node(prefix+'-run').click();assert.equal(node(prefix+'-result').hidden,false);assert.ok(node(prefix+'-result').innerHTML.includes('Prediction'))}
for(const w of values['spec-weather']){click('spec-weather',w);assert.equal(node('spec-run').disabled,true);click('spec-pred','selective');reveal('spec');const result=run("['gray','selective'].map(m=>bisect(t=>specFlux(t,"+({clear:.8,humid:.35,cloud:0}[w])+",m).reduce((a,b)=>a+b,0)+6*(t-TA)))");console.log('Spectral',w,result.map(v=>(v-273.15).toFixed(2)));if(w==='cloud')assert.ok(Math.abs(result[0]-result[1])<.001);else assert.ok(result[1]<result[0])}
const expected={base:'A',cloud:'none',wind:'none',humid:'both',distance:'both',swap:'B'};
for(const w of values['dew-scenario']){click('dew-scenario',w);click('dew-pred',expected[w]);reveal('dew');const z=run('scenarioResult(scenarios.'+w+')');console.log('Dew',w,z);assert.equal(z.out,expected[w]);assert.ok(node('dew-result').innerHTML.includes('Prediction supported'))}
for(const w of values['time-scenario']){click('time-scenario',w);click('time-pred','yes');reveal('time');const data=run('simulate('+JSON.stringify(w)+')');assert.equal(data.length,631);assert.ok(data.every(p=>p.m.every(m=>m>=0)&&p.t.every(Number.isFinite)));const dawn=data.find(p=>p.min===0),cross=data.find(p=>p.min>=0&&p.t[0]>p.t[1]+.05&&p.m[0]>.1&&p.m[1]<=.1);console.log('Time',w,'dawn',dawn,'warmer and wet',cross||'not observed');if(w==='sun')assert.ok(cross);if(w==='none'||w==='reverse')assert.ok(!cross)}
node('design-run').click();assert.ok(node('design-result').innerHTML.includes('5 of 5 discriminating tests selected'));
assert.ok(Math.abs(run('slantTransmission(.8, 60)') - .64) < 1e-12);
assert.equal(run('slantTransmission(0, 60)'), 0);
const sheltered = run('wallBalance(.8)'), distant = run('wallBalance(12)');
assert.ok(Math.abs(sheltered.equilibrium - run('scenarioResult(scenarios.base).t[1]')) < 1e-12);
assert.ok(sheltered.margin < 0 && distant.margin > 0);
assert.equal(run('daylightCooling(20).net'), -110);
assert.ok(Math.abs(run('daylightCooling(100 * 60 / 850).net')) < 1e-12);
// Search the markup for private references, and verify encoded artwork as binary.
const images = [];
const markup = html.replace(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g, (_, data) => {
  const bytes = Buffer.from(data, 'base64');
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ');
  assert.equal(bytes.readUInt32LE(16) + 20 + (bytes.readUInt32LE(16) % 2), bytes.length);
  images.push(bytes);
  return 'data:image/webp';
});
assert.ok(!/(Cupertino|Simon|IMG_1245|IMG_1246|jpeg|jpg)/i.test(markup));
for (const name of ['driveway', 'windows']) {
  const art = fs.readFileSync(new URL('../assets/' + name + '.webp', import.meta.url));
  assert.ok(images.some(image => image.equals(art)), 'Missing artwork: ' + name);
}
const night = run("simulate('sun')");
const dew = run('dewpoint(c(TA), scenarios.base.rh)');
assert.equal(night.find(p => p.t[0] < dew).min, -471);
assert.equal(night.find(p => p.min >= 0 && p.t[0] > dew).min, 11);
assert.equal(night.find(p => p.min >= 0 && p.t[0] > p.t[1] + .05 && p.m[0] > .1).min, 21);
assert.equal(night.find(p => p.min >= 0 && p.m[0] <= .1).min, 114);
assert.ok(run('wallBalance(4.1).margin < 0 && wallBalance(4.2).margin > 0'));
const cloudy = run("simulate('sun', scenarios.cloud.es)");
assert.ok(cloudy.every(sample => sample.m.every(m => m === 0)));
assert.ok(cloudy[0].flux[0].sky > night[0].flux[0].sky);
assert.ok(Math.abs(night[0].flux[0].net + 44.01) < .01);
assert.ok(Math.abs(night[0].flux[1].net + 3.15) < .01);
assert.ok(night[480].flux[0].latent > 0 && night[501].flux[0].latent < 0);
const radiationLoss = run('rad');
const views = run('[scenarios.base.fa, scenarios.base.fb]');
for (const [trajectory, emissivity] of [[night, .72], [cloudy, .98]]) {
  for (const sample of trajectory) {
    sample.flux.forEach((flux, i) => {
      const loss = radiationLoss(sample.t[i] + 273.15, views[i], emissivity);
      assert.ok(Math.abs(flux.radiation + loss) < 1e-8);
      assert.ok(Math.abs(flux.net - (flux.air + flux.solar + flux.latent - loss)) < 1e-8);
    });
  }
}
console.log('All interaction and model checks passed.');
