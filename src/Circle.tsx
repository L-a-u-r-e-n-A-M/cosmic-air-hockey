import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { Ref } from 'react'

// types of some necessary functions for Circle
type CircleHandle = {
    getRadius: () => number,
    getMass: () => number,
    resetPosition: () => void,
    getPosition: () => {x: number, y: number},
    getMovementBounds: () => {minX: number, minY: number, maxX: number, maxY: number},
    setCoords: (x: number, y:number) => void,
    getCenter: () => { x: number; y: number },
    moveBy: (x: number, y: number) => void
}

// when putting this component in something else (Player, Opponent, Puck), you can define the movement area and radius
function Circle({ ref, movementArea = 'full', radius = 25 }: {
    // types
    ref?: Ref<CircleHandle>
    radius?: number
    movementArea?: 'left' | 'right' | 'full'
}) {
    const [position, setPosition] = useState({ x: 0, y: 0 })
    const mass = 100;

    // useRef is here to access the div DOM element which is returned in the JSX for this function
    const elementRef = useRef<HTMLDivElement>(null)

    // useImperativeHandle used here so that only the required functions are passed as reference to the parent
    useImperativeHandle(ref, () => {
        function getMovementBounds() {

            const element = elementRef.current!
            const container = element.offsetParent as HTMLElement
            const halfWidth = container.clientWidth / 2
            const minX = movementArea === 'right' ? halfWidth : 0
            const rightEdge = movementArea === 'left' ? halfWidth : container.clientWidth
            // Keep the entire circle inside its assigned area.
            return {
                minX,
                minY: 0,
                maxX: Math.max(minX, rightEdge - element.offsetWidth),
                maxY: Math.max(0, container.clientHeight - element.offsetHeight),
            }
        }

        function getPosition() {
            const element = elementRef.current!
            const container = element.offsetParent as HTMLElement
            const bounds = element.getBoundingClientRect()
            const containerBounds = container.getBoundingClientRect()

            return {
                x: bounds.left - containerBounds.left - container.clientLeft,
                y: bounds.top - containerBounds.top - container.clientTop,
            }
        }

        function moveBy(x: number, y: number) {
            const { minX, minY, maxX, maxY } = getMovementBounds()
            setPosition(position => ({
                x: Math.min(maxX, Math.max(minX, position.x + x)),
                y: Math.min(maxY, Math.max(minY, position.y + y)),
            }))
        }

        function setCoords(x: number, y: number) {
            const { minX, minY, maxX, maxY } = getMovementBounds()
            // makes sure that position is in bounds
            setPosition({
                x: Math.min(maxX, Math.max(minX, x)),
                y: Math.min(maxY, Math.max(minY, y)),
            })
        }

        function getCenter() {
            const bounds = elementRef.current!.getBoundingClientRect()
            return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
        }

        // sets circle to the center of its movement bounds (center left for player, center right for opponent, center for puck)
        function resetPosition() {
            const { minX, minY, maxX, maxY } = getMovementBounds()
            setCoords((minX + maxX) / 2, (minY + maxY) / 2)
        }

        // returns functions, including a getter for the radius
        return { moveBy, getCenter, setCoords, resetPosition, getPosition, getMovementBounds, getRadius: () => radius, getMass: () => mass }
    }, [movementArea, radius])

    // Initially sets position of Circle (sets it again if radius or movementArea change)
    useLayoutEffect(() => {
        const element = elementRef.current!
        const container = element.offsetParent as HTMLElement
        const centerX = container.clientWidth * (movementArea === 'left' ? 0.25 : movementArea === 'right' ? 0.75 : 0.5)
        setPosition({
            x: Math.max(0, centerX - radius),
            y: Math.max(0, container.clientHeight / 2 - radius),
        })
    }, [movementArea, radius])

    return (
        <div
            ref={elementRef}
            style={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: radius * 2,
                width: radius * 2,
                backgroundColor: 'red',
                borderRadius: '50%',
                transform: `translate(${position.x}px, ${position.y}px)`,
            }}
        />
    )
}

export default Circle;
export type {CircleHandle};