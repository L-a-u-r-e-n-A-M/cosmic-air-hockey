import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {goalSound, collisionSound} from "./sfx.ts"
import type { Ref, RefObject, } from 'react';
import {type CircleHandle} from "./Circle";
import Circle from "./Circle";
import explosionImage from '../assets/Explosion.png';

// type of the function getDistance for puck, which takes a object of type Circle handle and returns a number (distance)
type PuckHandle = CircleHandle & {
    getDistance: (other: CircleHandle) => number
}

function Puck({ ref, playerRef, opponentRef, onScore, onGoalChange, pausedRef, radius = 25 }: {
    pausedRef: RefObject<boolean>
    ref?: Ref<PuckHandle>
    playerRef: RefObject<CircleHandle | null>
    opponentRef: RefObject<CircleHandle | null>
    onScore: (playerPoints: number, opponentPoints: number) => void
    onGoalChange: (show: boolean) => void
    radius?: number
}) {
    const [explosion, setExplosion] = useState<{ x: number; y: number; size: number } | null>(null)
    const circleRef = useRef<CircleHandle>(null)
    // Velocity is in pixels per second and persists between animation frames.
    const velocityRef = useRef({ x: 0, y: 0 })


    function getDistance(other: CircleHandle) {
        const center = circleRef.current!.getCenter()
        const otherCenter = other.getCenter()
        return Math.hypot(otherCenter.x - center.x, otherCenter.y - center.y)
    }

    // returns a 2D unit vector [x,y] pointing from Puck to another Circle
    function getVector(other: CircleHandle): [number, number] {
        const center = circleRef.current!.getCenter();
        const otherCenter = other.getCenter();

        const deltaX: number = otherCenter.x - center.x;
        const deltaY: number = otherCenter.y - center.y;
        const magnitude: number = Math.hypot(deltaX, deltaY);
        return magnitude === 0 ? [0, 0] : [deltaX/magnitude, deltaY/magnitude];
    }

    useImperativeHandle(ref, () => ({
        getDistance,
        getRadius: () => circleRef.current!.getRadius(),
        getMass: () => circleRef.current!.getMass(),
        resetPosition: () => {
            velocityRef.current = { x: 0, y: 0 }
            circleRef.current!.resetPosition()
        },
        getPosition: ()=> circleRef.current!.getPosition(),
        getMovementBounds: () => circleRef.current!.getMovementBounds(),
        moveBy: (x, y) => circleRef.current!.moveBy(x, y),
        getCenter: () => circleRef.current!.getCenter(),
        setCoords: (x, y) => circleRef.current!.setCoords(x, y),
    }), [])

    // Recalculate gravity, integrate movement, and check collisions each frame.
    useEffect(() => {
        const GRAV_CONST = 10000 // Game gravity; acceleration is in pixels per second squared.
        let animationFrame = 0
        let previousTime: number | null = null
        let resetTimer: number | undefined

        function animate(time: number) {
            // Avoid a large movement jump after a slow frame or background tab.
            const seconds = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.05)
            previousTime = time
            const puck = circleRef.current
            const player = playerRef.current
            const opponent = opponentRef.current

            if (puck && player && opponent && !pausedRef.current) {
                const playerDistance = getDistance(player)
                const opponentDistance = getDistance(opponent)
                const touchesPlayer = playerDistance < puck.getRadius() + player.getRadius()
                const touchesOpponent = opponentDistance < puck.getRadius() + opponent.getRadius()

                const movementBounds = puck.getMovementBounds()
                const position = puck.getPosition()
                const tolerance = 0.01;

                const playerScores = position.x >= movementBounds.maxX - tolerance;

                const opponentScores = position.x <= movementBounds.minX + tolerance;

                // Preserve the scoring rules and report both increments together.
                const playerPoints = (playerScores ? 5 : 0) + (touchesOpponent ? 1 : 0)
                const opponentPoints = (opponentScores ? 5 : 0) + (touchesPlayer ? 1 : 0)
                if (playerPoints || opponentPoints) {
                    onScore(playerPoints, opponentPoints)
                }

                if (touchesPlayer || touchesOpponent || playerScores || opponentScores) {
                    velocityRef.current = { x: 0, y: 0 }
                    pausedRef.current = true
                    // Only crossing a goal boundary shows the goal indicator.
                    onGoalChange(playerScores || opponentScores)

                    if (playerScores || opponentScores ){
                        goalSound.play();
                    }

                    if (touchesPlayer || touchesOpponent){
                        collisionSound.play();

                        setExplosion({
                            x: position.x + puck.getRadius(),
                            y: position.y + puck.getRadius(),
                            size: Math.max(160, puck.getRadius() * 6),
                        })
                    }
                    resetTimer = window.setTimeout(() => {
                        playerRef.current?.resetPosition()
                        opponentRef.current?.resetPosition()
                        circleRef.current?.resetPosition()
                        setExplosion(null)
                        onGoalChange(false)
                        previousTime = null
                        pausedRef.current = false
                    }, 2000)
                } else {
                    // Clamp the denominator to avoid division by zero.
                    const f1Mag = GRAV_CONST * puck.getMass() * player.getMass() / Math.max(playerDistance ** 2, 1)
                    const f1Dir = getVector(player)
                    const f2Mag = GRAV_CONST * puck.getMass() * opponent.getMass() / Math.max(opponentDistance ** 2, 1)
                    const f2Dir = getVector(opponent)
                    const f = [f1Dir[0] * f1Mag + f2Dir[0] * f2Mag,
                               f1Dir[1] * f1Mag + f2Dir[1] * f2Mag]
                    const a = [f[0] / puck.getMass(), f[1] / puck.getMass()]

                    // Acceleration changes velocity; velocity changes position.
                    const velocity = velocityRef.current
                    velocity.x += a[0] * seconds
                    velocity.y += a[1] * seconds
                    puck.moveBy(velocity.x * seconds, velocity.y * seconds)
                }
            }
            animationFrame = window.requestAnimationFrame(animate)
        }

        animationFrame = window.requestAnimationFrame(animate)
        return () => {
            window.cancelAnimationFrame(animationFrame)
            window.clearTimeout(resetTimer)
            pausedRef.current = false
            onGoalChange(false)
        }
    }, [playerRef, opponentRef, onScore, onGoalChange, pausedRef])

    return (
        <>
            {explosion && (
                <img
                    src={explosionImage}
                    alt=""
                    style={{
                        position: 'absolute',
                        left: explosion.x,
                        top: explosion.y,
                        width: explosion.size,
                        height: explosion.size,
                        transform: 'translate(-50%, -50%)',
                        pointerEvents: 'none',
                    }}
                />
            )}
            <Circle ref={circleRef} pausedRef={pausedRef} radius={radius} />
        </>
    )
}

export default Puck;
export type {PuckHandle}