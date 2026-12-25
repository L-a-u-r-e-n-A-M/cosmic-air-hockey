import { useImperativeHandle, useRef, useEffect, type Ref, type RefObject} from 'react';
import {type CircleHandle} from "./Circle";
import Circle from "./Circle";

function Opponent({ ref, pausedRef, radius = 25 }: { ref?: Ref<CircleHandle>; pausedRef?: RefObject<boolean>; radius?: number }) {
    const circleRef = useRef<CircleHandle>(null)
    useImperativeHandle(ref, () => ({
        getRadius: () => circleRef.current!.getRadius(),
        getMass: () => circleRef.current!.getMass(),
        resetPosition: () => circleRef.current!.resetPosition(),
        getPosition: () => circleRef.current!.getPosition(),
        getMovementBounds: () => circleRef.current!.getMovementBounds(),
        moveBy: (x, y) => circleRef.current!.moveBy(x, y),
        getCenter: () => circleRef.current!.getCenter(),
        setCoords: (x, y) => circleRef.current!.setCoords(x, y),
    }), [])

    // Register input listeners and start the animation loop when Player mounts.
    useEffect(() => {
        const heldKeys = new Set<string>()
        const speed = 240 // pixels per second
        let previousTime: number | null = null
        let animationFrame = 0

        function clearKeys() {
            heldKeys.clear()
            previousTime = null
        }

        function handleKeyDown(event: KeyboardEvent) {
            // Leave typing and keyboard shortcuts alone.
            if (event.ctrlKey || event.metaKey || event.altKey ||
                (event.target instanceof HTMLElement &&
                    (event.target.isContentEditable || event.target.closest('input, textarea, select')))) {
                clearKeys()
                return
            }

            const key = event.key
            if (!['ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(key)) return
            heldKeys.add(key)
            event.preventDefault()
        }

        function handleKeyUp(event: KeyboardEvent) {
            heldKeys.delete(event.key)
        }

        function animate(time: number) {
            // Elapsed time keeps speed consistent across different refresh rates.
            // Cap it to avoid a jump after a delayed frame.
            const seconds = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.05)

            previousTime = time

            // if d is held, this will be +1, if a is held, this will be -1, if 0 or both are held, it will be 0;
            // this determines direction of horizontal travel
            const x = Number(heldKeys.has('ArrowRight')) - Number(heldKeys.has('ArrowLeft'))

            // if s is held, this will be +1, if w is held, this will be -1, if 0 or both are held, it will be 0
            // this determines direction of vertical travel
            const y = Number(heldKeys.has('ArrowDown')) - Number(heldKeys.has('ArrowUp'))

            // 0 or +- sqrt(2)
            // hypotenuse used to ensure speed is the same in all directions
            const length = Math.hypot(x, y)

            // if statement prevents zero division
            if (length > 0) {
                // Diagonal movement should have the same speed as other directions.
                const distance = speed * seconds
                circleRef.current?.moveBy(x / length * distance, y / length * distance)
            }
            animationFrame = window.requestAnimationFrame(animate)
        }

        // adds handlers
        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)
        window.addEventListener('blur', clearKeys)
        window.addEventListener('focusin', clearKeys)
        document.addEventListener('visibilitychange', clearKeys)
        animationFrame = window.requestAnimationFrame(animate)

        // cleanup
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
            window.removeEventListener('blur', clearKeys)
            window.removeEventListener('focusin', clearKeys)
            document.removeEventListener('visibilitychange', clearKeys)
            window.cancelAnimationFrame(animationFrame)
        }
    }, [])

    return <Circle ref={circleRef} pausedRef={pausedRef} movementArea="right" radius={radius} />
}

export default Opponent;