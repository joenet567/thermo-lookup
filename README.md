# Water & Air at 1 atm

Single-file property lookup: type a temperature, get the thermophysical properties of
**liquid water**, **air**, or **water vapor** at 1 atm, linearly interpolated between table rows.

Open `water-air-1atm.html` in any browser. No server, no build step, no dependencies —
it works from `file://` on a laptop and from local storage on Android. Save it to the phone
and add it to the home screen; the only network request is Google Fonts, and there are
declared fallbacks so it looks right offline.

## Source data

Transcribed from Cengel, *Appendix A — Property Tables and Charts (SI Units)*:

| Fluid | Table | Rows | Range |
|---|---|---|---|
| Water (liquid) | A–15, Properties of saturated water | 39 | 0 – 360 °C |
| Air | A–22, Properties of air at 1 atm pressure | 41 | −150 – 2000 °C |
| Water vapor | A–23, Properties of gases at 1 atm — water vapor block | 12 | −50 – 2000 °C |

Table A–15 is a *saturated* water table, but Cengel's own note 1 says the tabulated
properties (except vapour density) hold at any pressure with negligible error except near
the critical point — which is what makes it the right table for water at 1 atm. Above
100 °C the app says so and offers the water-vapor table instead.

## What it computes

- Linear interpolation between the two bracketing rows; the rail under the controls names
  those rows and the fraction across. Out of range it clamps to the end row and says so —
  it never extrapolates.
- `ν = μ/ρ` and `α = k/ρc_p` for water, which A–15 does not tabulate (note 1 says to
  compute them). The tabulated columns are interpolated first, then divided.
- `β = 1/T` (kelvin) for the two gases, which A–22/A–23 do not tabulate.
- Blank source cells stay blank: water β is not tabulated above 320 °C and reads `—`.

Each cell carries a sparkline of that property across the whole table with a dot at the
current temperature — a quick check on whether linear interpolation is reasonable at that
point, or whether you are on a curved stretch. The slider runs in **table-row index space**,
so every row interval gets equal travel and the dense part of the table is easy to hit.

## Rebuilding

`src/` holds the extraction and build chain. The data is parsed from the PDF rather than
typed by hand, so it can be regenerated:

```bash
pip install pdfplumber                     # only parse.py needs it
python src/parse.py path/to/Appendix-A.pdf # PDF -> src/tables.json
python src/verify.py                       # cross-checks nu=mu/rho, alpha=k/rho.cp, Pr=nu/alpha per row
python src/build.py                        # body.html + app.js + tables.json -> water-air-1atm.html
```

The PDF is not in this repo. `parse.py` takes its path as the only argument and
prints a usage message if it is missing. It reads fixed PDF page numbers (page 26
for A-15, page 34 for A-22, pages 35-36 for A-23), so it expects the same edition
of the Appendix as the one the tables were transcribed from. A different
pagination needs those numbers changed in `parse.py`.

`src/tables.json` is committed, so `verify.py` and `build.py` run without the PDF.
`build.py` writes `water-air-1atm.html` in the repo root, and also
`src/artifact.html` (the same page without the document wrapper, git-ignored).
All three scripts can run from any directory.

`verify.py` is the transcription check: the tables carry redundant columns, so a mangled
digit breaks one of those identities. Current worst residuals are 0.17 % (air), 0.06 %
(vapor) and 1.36 % (water vapor Pr) — all the tables' own rounding, no transcription errors.

Edit `src/body.html` (markup + CSS) or `src/app.js` (logic), then re-run `build.py`;
editing `water-air-1atm.html` directly will be overwritten.

## License

MIT, see [LICENSE](LICENSE).

The licence covers the code only. The property values are transcribed from Cengel, *Appendix A — Property Tables and Charts (SI Units)*, and remain subject to the source's own terms.
