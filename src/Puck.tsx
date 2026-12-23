import { useEffect, useImperativeHandle, useRef } from 'react';
import type { Ref, RefObject } from 'react';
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
        return Math.hypot(center.x - otherCenter.x, center.y - otherCenter.y)
    }

    useImperativeHandle(ref, () => ({
        getDistance,
        getRadius: () => circleRef.current!.getRadius(),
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

    return <Circle ref={circleRef} radius={radius} />
}

export default Puck;
export type {PuckHandle}