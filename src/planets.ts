import mercuryImage from '../assets/Mercury.png';
import venusImage from '../assets/Venus.png';
import earthImage from '../assets/Earth.png';
import marsImage from '../assets/Mars.png';
import jupiterImage from '../assets/Jupiter.png';
import saturnImage from '../assets/Saturn.png';
import uranusImage from '../assets/Uranus.png';
import neptuneImage from '../assets/Neptune.png';
import plutoImage from '../assets/Pluto.png';
import cosmicDonutImage from '../assets/CosmicDonut.png';

const SCALE_CONST = 250;
const GAS_GIANT_SCALE_CONST = 800;
const GAS_GIANT_NERF = 4;
const ROCKY_PLANET_BOOST = 2;
const PLUTO_BOOST = 100;
const MERCURY_MARS_BOOST = 5;

// this gives the actual masses and radii of these planets
// masses are *10^24 kg, radii are in kms
const planets = [
    {
        image: mercuryImage,
        mass: 0.330*ROCKY_PLANET_BOOST*MERCURY_MARS_BOOST,
        radius: 2439.5/SCALE_CONST
    },
    {
        image: venusImage,
        mass: 4.87* ROCKY_PLANET_BOOST,
        radius: 6052/SCALE_CONST
    },
    {
        image: earthImage,
        mass: 5.97*ROCKY_PLANET_BOOST,
        radius: 6378/SCALE_CONST
    },
    {
        image: marsImage,
        mass: 0.642*ROCKY_PLANET_BOOST*MERCURY_MARS_BOOST,
        radius: 3396/SCALE_CONST
    },
    {
        image: jupiterImage,
        mass: 1898/GAS_GIANT_NERF,
        radius: 71492/GAS_GIANT_SCALE_CONST
    },
    {
        image: saturnImage,
        mass: 568/GAS_GIANT_NERF,
        radius: 60268/GAS_GIANT_SCALE_CONST
    },
    {
        image: uranusImage,
        mass: 86.8/GAS_GIANT_NERF,
        radius: 25559/GAS_GIANT_SCALE_CONST
    },
    {
        image: neptuneImage,
        mass: 102/GAS_GIANT_NERF,
        radius: 24764/GAS_GIANT_SCALE_CONST
    },
    {
        image: plutoImage,
        mass: 0.0130*ROCKY_PLANET_BOOST*PLUTO_BOOST,
        radius: 1188/SCALE_CONST
    },
    {
        image: cosmicDonutImage,
        mass: 8*ROCKY_PLANET_BOOST,
        radius: 10000/SCALE_CONST,
    }
]

export default planets;