# 夜光虫

A night sea that answers touch.

Open `index.html` in a browser and click once. Move the pointer across the water:
the plankton light up in expanding rings, then fade. Nothing is pre-recorded and no
textures are loaded — every pixel is computed in real time.

## What is rendered

- A raymarched ocean height field (no meshes, no textures)
- A crescent moon with a physically inspired phase term, its glitter path on the water
- A procedural sky: stars, Milky Way, airglow, occasional meteors, a distant headland
- Bioluminescent crests driven by crest sharpness, slope, foam and a slow travelling pulse
- Bloom, ACES tone mapping, vignette and grain
- Procedural audio: surf, deep rumble, sparse pentatonic chimes

## Interaction

A small point of light follows the pointer so you always know where you are.
Move it over the sea to leave light behind. Click to make a sound.

## Notes

- Requires WebGL2.
- Resolution adapts to the frame rate.
- No dependencies, no build step, one file.

`夜光虫` is a single-celled plankton that glows when the water is disturbed.
