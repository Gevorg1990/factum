import io
import math
import os
import struct
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient
from sonabo_server import app


def sample_pcm(text, voice):
    frequency = 400 if voice == 'female' else 300
    samples = (int(10000 * math.sin(2 * math.pi * frequency * i / 24000)) for i in range(6000))
    with io.BytesIO() as audio:
        for sample in samples:
            audio.write(struct.pack('<h', sample))
        yield audio.getvalue()


class SonaboWorkerTest(unittest.TestCase):
    def test_cms_contract_and_real_mp3_encoding(self):
        with tempfile.TemporaryDirectory() as folder:
            voice = Path(folder, 'reference.wav')
            voice.touch()
            env = {
                'SONABO_DEVICE': 'cpu', 'SONABO_MODEL_DIR': folder,
                'SONABO_MALE_WAV': str(voice), 'SONABO_FEMALE_WAV': str(voice),
                'SONABO_HOSTED': '1', 'SONABO_TOKEN': 'test-token',
            }
            with (
                patch.dict(os.environ, env),
                patch.dict(sys.modules, {'hy_norm': SimpleNamespace(normalize=str.strip)}),
                patch('sonabo_server.load_synthesis', return_value=sample_pcm) as load,
            ):
                with TestClient(app) as client:
                    self.assertEqual(client.get('/healthz').json(), {'ok': True, 'model': 'sonabo-v1'})
                    data = {'input': 'Բարի լույս։ Ահա երկրորդ նախադասությունը։', 'voice': 'female'}
                    self.assertEqual(client.post('/v1/audio/speech', json=data).status_code, 401)
                    response = client.post('/v1/audio/speech', json=data, headers={'Authorization': 'Bearer test-token'})
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.headers['content-type'], 'audio/mpeg')
                    decoded = subprocess.run(
                        ['ffmpeg', '-loglevel', 'error', '-xerror', '-i', 'pipe:0', '-f', 's16le', 'pipe:1'],
                        input=response.content, capture_output=True, check=True,
                    )
                    self.assertGreaterEqual(len(decoded.stdout), 12000 * 2)
                load.assert_called_once_with('cpu', Path(folder), {'male': str(voice), 'female': str(voice)})


if __name__ == '__main__':
    unittest.main()
