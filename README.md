# Night Sky Thermodynamics

An illustrated, interactive physics exhibit about nocturnal radiative cooling, the atmospheric infrared window, sky exposure, condensation, and the thermal history of wet glass.

**[Open the live exhibit](https://az9713.github.io/night-sky-thermodynamics/)**

![Original diagram of sheltered and exposed surfaces](assets/hero.svg)

## Investigate the physics

- **Spectral thought experiment:** predict which emitter cools more effectively under transparent, humid, and opaque skies. Reveal spectral energy budgets and equilibrium temperatures.
- **Counterfactual dew detective:** isolate sky opacity, sensible heat transfer, humidity, wall geometry, and surface orientation. Predict which surface crosses its dew point, then compare all six cases.
- **Time-dependent model:** integrate heat and moisture balances over a night and sunrise. Test whether the warmer surface can remain wet after the colder surface is dry.
- **Experiment design:** choose tests that distinguish radiative shielding from moisture, material properties, and sunlight.

![The atmospheric transmission window and thermal emission spectrum](assets/spectrum.svg)

![Illustration of the wall's sky-view geometry](assets/geometry.svg)

## Run locally

Open `index.html` in a modern browser. All calculations, illustrations, and styling are bundled into the HTML; there are no external scripts or network requirements. External links are references only.

## Science and limitations

The exhibit uses the Stefan–Boltzmann and Planck laws, the Magnus dew-point approximation, idealized geometric view factors, and a coupled energy and moisture balance. The simulations are synthetic, with the assumptions and limitations stated alongside each investigation. They are not field measurements or a weather forecast. No third-party images are used.

For publication, select **Settings → Pages → Deploy from a branch → main → /(root)**. The `.nojekyll` file ensures static files are served directly.

## Automated model checks

Run `node tests/check-model.mjs` to exercise the prediction and reveal logic for every built-in scenario and verify the expected physics and water-inventory constraints.
