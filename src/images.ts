const SCALE_CONST = 400;

// this gives the actual masses and radii of these planets
// masses are *10^24 kg, radii are in kms
const images = [
    {
        image: "assets/Mercury.png",
        mass: 0.330,
        radius: 2439.5/SCALE_CONST
    },
    {
        image: "assets/Venus.png",
        mass: 4.87,
        radius: 6052/SCALE_CONST
    },
    {
        image: "assets/Earth.png",
        mass: 5.97,
        radius: 6378/SCALE_CONST
    },
    {
        image: "assets/Mars.png",
        mass: 0.642,
        radius: 3396/SCALE_CONST
    },
    {
        image: "assets/Jupiter.png",
        mass: 1898,
        radius: 71492/SCALE_CONST
    },
    {
        image: "assets/Saturn.png",
        mass: 568,
        radius: 60268/SCALE_CONST
    },
    {
        image: "assets/Uranus.png",
        mass: 86.8,
        radius: 25559/SCALE_CONST
    },
    {
        image: "assets/Neptune.png",
        mass: 102,
        radius: 24764/SCALE_CONST
    },
    {
        image: "assets/Pluto.png",
        mass: 0.0130,
        radius: 1188/SCALE_CONST
    },
    {
        image: "assets/CosmicDonut.png",
        mass: 1,
        radius: 10000/SCALE_CONST,
    }
]

export default images;