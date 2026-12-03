"""Evidence wrapper only: preserves command output, exit status and QA artifacts."""
import datetime
import json
import pathlib
import shutil
import subprocess
import sys
import time

root = pathlib.Path(__file__).resolve().parent
name, *command = sys.argv[1:]
destination = root / name
destination.mkdir(exist_ok=False)
if 'test:e2e' in command:
    # Previous runs were archived before this command; prevent stale evidence.
    for folder in ['test-results', 'playwright-report']:
        if pathlib.Path(folder).exists():
            shutil.rmtree(folder)
started = datetime.datetime.now(datetime.timezone.utc).isoformat()
t0 = time.monotonic()
with (destination / 'command.log').open('w') as log:
    log.write('COMMAND: ' + json.dumps(command) + '\n')
    log.flush()
    process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    for line in process.stdout:
        print(line, end='', flush=True)
        log.write(line)
        log.flush()
    code = process.wait()
metadata = {'command': command, 'started_utc': started, 'finished_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'duration_seconds': round(time.monotonic()-t0, 3), 'exit_code': code}
(destination / 'command.json').write_text(json.dumps(metadata, indent=2))
if 'test:e2e' in command:
    # Archive first, including partial results when the command failed.
    for folder in ['test-results', 'playwright-report']:
        if pathlib.Path(folder).exists():
            shutil.copytree(folder, destination / folder)
    # The report generated here belongs to this command, never the previous run.
    with (destination / 'visual-generation.log').open('w') as log:
        result = subprocess.run(['npm', 'run', 'test:visual'], stdout=log, stderr=subprocess.STDOUT)
    metadata['contact_sheet_exit_code'] = result.returncode
    if pathlib.Path('test-results/contact-sheets').exists():
        shutil.copytree('test-results/contact-sheets', destination / 'contact-sheets')
    (destination / 'command.json').write_text(json.dumps(metadata, indent=2))
print('ARCHIVED:', destination, 'EXIT:', code, flush=True)
sys.exit(code)
