import { useImperativeHandle, useLayoutEffect, useEffect, useRef, useState } from 'react'
import type { Ref, RefObject } from 'react'
import planets from './planets.ts';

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
function Circle({ ref, movementArea = 'full', pausedRef }: {
    // types
    pausedRef?: RefObject<boolean>
    ref?: Ref<CircleHandle>
    radius?: number
    movementArea?: 'left' | 'right' | 'full'
}) {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [mass, setMass] = useState(planets[0].mass);
    const [radius, setRadius] = useState(planets[0].radius);
    const [planetNumber, setPlanetNumber] = useState(0)
    const letters = ['z','x','c','v','b','n','m',',','.','/'];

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
            if (pausedRef?.current) return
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
            if (movementArea === "full"){
                let num = Math.floor(Math.random() * 4);
                setPlanetNumber(num);
                setRadius(planets[num].radius);
                setMass(planets[num].mass);
            }
        }

        // returns functions, including a getter for the radius
        return { moveBy, getCenter, setCoords, resetPosition, getPosition, getMovementBounds, getRadius: () => radius, getMass: () => mass }
    }, [movementArea, radius, mass, pausedRef])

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

    useEffect(() => {
        if (movementArea === 'full'){
            let num = Math.floor(Math.random() * 4);
            setPlanetNumber(num);
            setRadius(planets[num].radius);
            setMass(planets[num].mass);
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (pausedRef?.current) return
            if (event.ctrlKey || event.metaKey || event.altKey ||
                (event.target instanceof HTMLElement &&
                    (event.target.isContentEditable || event.target.closest('input, textarea, select')))) {
                return
            }

            const key = event.key;

            if (!isNaN(Number(key)) && movementArea === "left"){
                if (key != '0'){
                    setPlanetNumber(Number(key) - 1);
                    setMass(planets[Number(key)-1].mass);
                    setRadius(planets[Number(key)-1].radius);
                }
                else {
                    setPlanetNumber(9);
                    setMass(planets[9].mass);
                    setRadius(planets[9].radius);
                }
            }
            if (letters.includes(key) && movementArea === "right"){
                setPlanetNumber(letters.indexOf(key));
                setMass(planets[letters.indexOf(key)].mass);
                setRadius(planets[letters.indexOf(key)].radius);
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [])

    return (
        <div
            ref={elementRef}
            style={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: radius * 2,
                width: radius * 2,
                backgroundColor: 'black',
                borderRadius: '50%',
                transform: `translate(${position.x}px, ${position.y}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <img
                src={planets[planetNumber].image}
                alt={"image of a planet"}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                }}
            />
        </div>
    )
}

export default Circle;
export type {CircleHandle};