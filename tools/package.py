"""Deterministic preview and developer ZIP builder; standard library only."""
from __future__ import annotations

import hashlib
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'
DIST.mkdir(exist_ok=True)
IGNORE={'dist','__pycache__','.git','.pytest_cache','node_modules','.venv'}
EXCLUDED={'.DS_Store','.env','test-results','playwright-report'}
FIXED_TIME=(2026,1,1,0,0,0)


def write_zip(path, mapping):
    with ZipFile(path,'w') as archive:
        for name,source in sorted(mapping.items()):
            info=ZipInfo(name,FIXED_TIME)
            info.compress_type=ZIP_DEFLATED
            info.external_attr=0o644 << 16
            archive.writestr(info,source.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    return path

preview={
 'ListenBrainzRadio/index.html':ROOT/'app/index.html',
 'ListenBrainzRadio/README.md':ROOT/'README.md',
 'ListenBrainzRadio/docs/README_FR.md':ROOT/'docs/README_FR.md',
 'ListenBrainzRadio/docs/TEST_PLAN.md':ROOT/'docs/TEST_PLAN.md',
 'ListenBrainzRadio/docs/VALIDATION_FR.md':ROOT/'docs/VALIDATION_FR.md',
 'ListenBrainzRadio/docs/THIRD_PARTY_LICENSES.md':ROOT/'docs/THIRD_PARTY_LICENSES.md',
 'ListenBrainzRadio/LICENSE':ROOT/'LICENSE',
 'ListenBrainzRadio/docs/interface-en.png':ROOT/'docs/interface-en.png',
}
preview_zip=write_zip(DIST/'listenbrainz-radio-0.8.0-rc1-MIT-installation.zip',preview)

source={}
for f in ROOT.rglob('*'):
    if not f.is_file() or any(part in IGNORE or part in EXCLUDED for part in f.relative_to(ROOT).parts):
        continue
    if f.name.endswith(('.pyc','.log','.tmp','.bak','.swp')):continue
    source[f'listenbrainz-radio-0.8.0-rc1/{f.relative_to(ROOT).as_posix()}']=f
source_zip=write_zip(DIST/'listenbrainz-radio-0.8.0-rc1-MIT-projet-tests.zip',source)
checksums=''.join(f'{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.name}\n' for f in (preview_zip,source_zip))
(DIST/'SHA256SUMS.txt').write_text(checksums,encoding='utf-8')
for f in (preview_zip,source_zip):print(f'{f.name}: {f.stat().st_size:,} bytes')
print('SHA256SUMS.txt written; all archives are release-candidate builds, not a public release.')
