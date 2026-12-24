import { useEffect, useImperativeHandle, useRef } from 'react';
import type { Ref, RefObject, } from 'react';
import {type CircleHandle} from "./Circle";
import Circle from "./Circle";

// type of the function getDistance for puck, which takes a object of type Circle handle and returns a number (distance)
type PuckHandle = CircleHandle & {
    getDistance: (other: CircleHandle) => number
}

function Puck({ ref, playerRef, opponentRef, radius = 25 }: {
    ref?: Ref<PuckHandle>
    playerRef: RefObject<CircleHandle | null>
    opponentRef: RefObject<CircleHandle | null>
    radius?: number
}) {
    const circleRef = useRef<CircleHandle>(null)

    function getDistance(other: CircleHandle) {
        const center = circleRef.current!.getCenter()
        const otherCenter = other.getCenter()
        return Math.hypot(otherCenter.x - center.x, otherCenter.y - center.y)
    }

    // returns a 2D unit vector [x,y] pointing from Puck to another Circle
    function getVector(other: CircleHandle) {
        const center = circleRef.current!.getCenter();
        const otherCenter = other.getCenter();

        const deltaX: number = center.x - otherCenter.x;
        const deltaY: number = center.y - otherCenter.y;
        const magnitude: number = Math.hypot(deltaX, deltaY);
        return [deltaX/magnitude, deltaY/magnitude];
    }

    useImperativeHandle(ref, () => ({
        getDistance,
        getRadius: () => circleRef.current!.getRadius(),
        getMass: () => circleRef.current!.getMass(),
        resetPosition: () => circleRef.current!.resetPosition(),
        moveBy: (x, y) => circleRef.current!.moveBy(x, y),
        getCenter: () => circleRef.current!.getCenter(),
        setCoords: (x, y) => circleRef.current!.setCoords(x, y),
    }), [])

    // checks for collisions every time the player or opponent moves
    useEffect(() => {
        let animationFrame = 0

        function checkCollisions() {

            // vars for info on puck, player, opponent
            const puck = circleRef.current
            const player = playerRef.current
            const opponent = opponentRef.current

            // checks if touching player or opponent. If so, everything resets its position
            if (puck && player && opponent) {
                const touchesPlayer = getDistance(player) < puck.getRadius() + player.getRadius()
                const touchesOpponent = getDistance(opponent) < puck.getRadius() + opponent.getRadius()
                if (touchesPlayer || touchesOpponent) {
                    player.resetPosition()
                    opponent.resetPosition()
                    puck.resetPosition()
                }
            }
            // calls checkCollisions on the next repaint, so that this function always runs when there is a change
            animationFrame = window.requestAnimationFrame(checkCollisions)
        }

        // calls checkCollisions on the next "repaint"-> when the browser redraws the images to show a change
        // for example, a change in collision
        animationFrame = window.requestAnimationFrame(checkCollisions)
        return () => window.cancelAnimationFrame(animationFrame)
    }, [playerRef, opponentRef])

    // handles movement
    useEffect(()=>{
        const puck = circleRef.current;
        const player = playerRef.current;
        const opponent = opponentRef.current;
        const GRAV_CONST = 100;

        if (puck && player && opponent){
            const f1Mag = (GRAV_CONST * puck.getMass() * player.getMass())/Math.pow(getDistance(player), 2);
            const f1Dir = getVector(player);
            const f1 = [f1Dir[0] * f1Mag, f1Dir[1] * f1Mag];

            const f2Mag = (GRAV_CONST * puck.getMass() * opponent.getMass())/Math.pow(getDistance(opponent), 2);
            const f2Dir = getVector(opponent);
            const f2 = [f2Dir[0] * f2Mag, f2Dir[1] * f2Mag];

            const f = [f1[0] + f2[0], f1[1] + f2[1]];
            const a = [f[0]/puck.getMass(), f[1]/puck.getMass()];
        }

    },[])

    return <Circle ref={circleRef} radius={radius} />
}

export default Puck;
export type {PuckHandle}