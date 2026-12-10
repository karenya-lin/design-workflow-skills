"""Bundled helper scripts must document themselves and never write when asked for --help."""
from pathlib import Path
import hashlib
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
INSPECTOR = ROOT / 'ui-element-inspector'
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


if __name__ == '__main__':
    unittest.main()
