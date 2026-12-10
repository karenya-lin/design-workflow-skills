"""Bundled helper scripts must document themselves and never write when asked for --help."""
from pathlib import Path
import hashlib
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
INSPECTOR = ROOT / 'ui-element-inspector'
STATES = ROOT / 'states-preview-loop'
CAPTURE = STATES / 'scripts/capture_states.mjs'
GENERATED = [INSPECTOR / 'assets/i18n.js', INSPECTOR / 'assets/inspector.js']


def digest(path):
    return path.stat().st_mtime_ns, hashlib.sha256(path.read_bytes()).hexdigest()


class BuildLocalesHelpTests(unittest.TestCase):
    def run_script(self, *args):
        return subprocess.run([sys.executable, str(INSPECTOR / 'scripts/build_locales.py'), *args],
                              capture_output=True, text=True, timeout=60)

    def test_help_prints_usage_and_writes_nothing(self):
        before = [digest(path) for path in GENERATED]
        for flag in ('--help', '-h'):
            with self.subTest(flag=flag):
                result = self.run_script(flag)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertIn('usage:', result.stdout)
                self.assertIn('--help writes nothing', ' '.join(result.stdout.split()))
        self.assertEqual(before, [digest(path) for path in GENERATED])

    def test_unknown_option_fails_without_writing(self):
        before = [digest(path) for path in GENERATED]
        result = self.run_script('--no-such-option')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(before, [digest(path) for path in GENERATED])


class CaptureStatesHelperTests(unittest.TestCase):
    def test_script_is_bundled_documented_and_referenced(self):
        self.assertTrue(CAPTURE.is_file())
        source = CAPTURE.read_text(encoding='utf-8')
        for text in ('--help', '--dry-run', '--allow-remote', 'npm i -D playwright',
                     'npx playwright install chromium', 'states.html'):
            self.assertIn(text, source)
        self.assertNotIn('npm i -g', source)
        for doc in ('SKILL.md', 'references/quickstart.md'):
            with self.subTest(doc=doc):
                text = (STATES / doc).read_text(encoding='utf-8')
                self.assertIn('scripts/capture_states.mjs', text)
                self.assertIn('--help', text)
                self.assertIn('npm i -D playwright', text)

    @unittest.skipUnless(shutil.which('node'), 'Node.js is not installed')
    def test_help_and_validation_run_without_playwright_or_writes(self):
        with tempfile.TemporaryDirectory() as temp:
            out = Path(temp) / 'out'

            def run(*args):
                return subprocess.run(['node', str(CAPTURE), *args], cwd=temp,
                                      capture_output=True, text=True, timeout=60)

            result = run('--help')
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn('Usage:', result.stdout)
            result = run('--url', 'http://127.0.0.1:4321/card.html', '--widths', '390,1280',
                         '--out', str(out), '--dry-run')
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn('default-1280.png', result.stdout)
            for args in (('--url', 'https://example.com/', '--widths', '390', '--out', str(out)),
                         ('--url', 'http://127.0.0.1:4321/', '--widths', '0', '--out', str(out)),
                         ('--url', 'http://127.0.0.1:4321/', '--widths', '390'),
                         ('--no-such-option',)):
                with self.subTest(args=args):
                    result = run(*args)
                    self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
            self.assertFalse(out.exists())


if __name__ == '__main__':
    unittest.main()
