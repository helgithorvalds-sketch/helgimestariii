import {Config} from '@remotion/cli/config';

Config.setBrowserExecutable(process.env.REMOTION_CHROME ?? null);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCrf(17);
