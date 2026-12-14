"""Generate the Centro index from INE workbook and Madrid municipal CSV files.

Run with Python and openpyxl:
python scripts/importar-lugares.py /path/to/26codmun.xlsx /path/to/Distritos.csv /path/to/Barrios.csv
"""
import csv
import json
from pathlib import Path
import sys
import openpyxl

root = Path(__file__).resolve().parents[1]
workbook, district_file, barrio_file = map(Path, sys.argv[1:])
wb = openpyxl.load_workbook(workbook, read_only=True, data_only=True)
provinces = {"28": ("madrid", 179), "45": ("toledo", 204), "19": ("guadalajara", 288)}
entries = []
for code, (slug, expected) in provinces.items():
    by_province = [
        [code + n, place.strip(), slug, "municipio", ""]
        for c, n, _, place in wb[code].values
        if c == code and isinstance(n, str) and n.isdigit() and isinstance(place, str)
    ]
    assert len(by_province) == expected, (code, len(by_province))
    entries.extend(by_province)


def read_csv(path):
    raw = path.read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeError:
        text = raw.decode("cp1252")
    return list(csv.DictReader(text.splitlines(), delimiter=";"))


districts = {int(row["COD_DIS"]): row["NOMBRE"].strip() for row in read_csv(district_file)}
assert len(districts) == 21
for code, name in districts.items():
    entries.append([f"d{code:02d}", name, "madrid", "distrito", "Madrid"])
barrios = read_csv(barrio_file)
assert len(barrios) == 131
for row in barrios:
    code = int(row["CODDIS"])
    parent = districts[code]
    assert parent.casefold() == row["NOMDIS"].strip().casefold(), row
    entries.append(["b" + row["COD_BAR"], row["NOMBRE"].strip(), "madrid", "barrio", parent])
assert len(entries) == len({row[0] for row in entries}) == 823
assert any(row[1] == "El Cañaveral" and row[4] == "Vicálvaro" for row in entries)
assert any(row[1] == "Ensanche de Vallecas" and row[4] == "Villa de Vallecas" for row in entries)
data = {
    "sources": [
        {"author": "INE", "source": "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177031&idp=1254734710990", "version": "2026-01-01"},
        {"author": "Ayuntamiento de Madrid", "source": "https://datos.madrid.es/dataset/300496-0-barrios-madrid", "license": "https://creativecommons.org/licenses/by/4.0/", "transformation": "Solo nombres, códigos y parentesco territorial."},
        {"author": "Ayuntamiento de Madrid", "source": "https://datos.madrid.es/dataset/300497-0-distritos-municipales-madrid", "license": "https://creativecommons.org/licenses/by/4.0/", "transformation": "Solo nombres y códigos de distrito."},
    ],
    "entries": sorted(entries, key=lambda row: row[0]),
}
(root / "dist/zonas/lugares.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print("671 municipios, 21 distritos y 131 barrios comprobados.")
