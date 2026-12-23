import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { Ref, RefObject } from 'react'
import './App.css'

// types of some necessary functions for Circle
type CircleHandle = {
  setCoords: (x: number, y:number) => void,
  getCenter: () => { x: number; y: number },
  moveBy: (x: number, y: number) => void
}

// type of the function getDistance for puck, which takes a object of type Circle handle and returns a number (distance)
type PuckHandle = {
  getDistance: (other: CircleHandle) => number
}

function App() {

  return (
    <>
      <Container/>
    </>
  )
}

function Container() {
  const playerRef = useRef<CircleHandle>(null)
  const opponentRef = useRef<CircleHandle>(null)
  const puckRef = useRef<PuckHandle>(null)

  return (
      <>
        <style>
          {`
                #container {
                    width: 800px;
                    height: 500px;
                    border: 3px solid black;
                    position: relative;
                    margin: 20px;
                }`}
        </style>
        <div id='container'>
          <Player ref={playerRef} />
          <Opponent ref={opponentRef} />
          <Puck ref={puckRef} />
          <DisplayDistance playerRef={playerRef} opponentRef={opponentRef} puckRef={puckRef} />
        </div>
      </>
  )
}

function Circle({ ref, movementArea = 'full' }: {
  ref?: Ref<CircleHandle>
  movementArea?: 'left' | 'right' | 'full'
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 })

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
        maxX: rightEdge - element.offsetWidth,
        maxY: container.clientHeight - element.offsetHeight,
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
    return { moveBy, getCenter, setCoords }
  }, [movementArea])

  return (
    <div
      ref={elementRef}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        height: 50,
        width: 50,
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    />
  )
}

function DisplayDistance({ playerRef, opponentRef, puckRef }: {
  playerRef: RefObject<CircleHandle | null>
  opponentRef: RefObject<CircleHandle | null>
  puckRef: RefObject<PuckHandle | null>
}) {
  const [distances, setDistances] = useState<{ player: number; opponent: number } | null>(null)

  // updates distances whenever playerRef, opponentRef, or puckRef changes
  useEffect(() => {
    let animationFrame = 0

    function updateDistances() {
      const player = playerRef.current
      const opponent = opponentRef.current
      const puck = puckRef.current
      if (player && opponent && puck) {
        const playerDistance = puck.getDistance(player)
        const opponentDistance = puck.getDistance(opponent)

        setDistances(previous =>
          previous?.player === playerDistance && previous.opponent === opponentDistance
            ? previous
            : { player: playerDistance, opponent: opponentDistance })
      }
      animationFrame = window.requestAnimationFrame(updateDistances)
    }

    animationFrame = window.requestAnimationFrame(updateDistances)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [playerRef, opponentRef, puckRef])

  return (
    <>
      <p>Distance between puck and player: {distances ? `${distances.player.toFixed(1)} px` : '_'}</p>
      <p>Distance between puck and opponent: {distances ? `${distances.opponent.toFixed(1)} px` : '_'}</p>
    </>
  )
}

function Player({ ref }: { ref?: Ref<CircleHandle> }) {
  // Share the Circle handle while retaining access for keyboard movement.
  const circleRef = useRef<CircleHandle>(null)
  useImperativeHandle(ref, () => ({
    moveBy: (x, y) => circleRef.current!.moveBy(x, y),
    getCenter: () => circleRef.current!.getCenter(),
    setCoords: (x: number, y: number) => circleRef.current!.setCoords(x, y),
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

      const key = event.key.toLowerCase()
      if (!['w', 'a', 's', 'd'].includes(key)) return
      heldKeys.add(key)
      event.preventDefault()
    }

    function handleKeyUp(event: KeyboardEvent) {
      heldKeys.delete(event.key.toLowerCase())
    }

    function animate(time: number) {
      // Elapsed time keeps speed consistent across different refresh rates.
      // Cap it to avoid a jump after a delayed frame.
      const seconds = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.05)

      previousTime = time

      // if d is held, this will be +1, if a is held, this will be -1, if 0 or both are held, it will be 0;
      // this determines direction of horizontal travel
      const x = Number(heldKeys.has('d')) - Number(heldKeys.has('a'))

      // if s is held, this will be +1, if w is held, this will be -1, if 0 or both are held, it will be 0
      // this determines direction of vertical travel
      const y = Number(heldKeys.has('s')) - Number(heldKeys.has('w'))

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

    // initializes player position
    circleRef.current?.setCoords(10,200);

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

  return <Circle ref={circleRef} movementArea="left" />
}

function Opponent({ ref }: { ref?: Ref<CircleHandle> }) {
  const circleRef = useRef<CircleHandle>(null)
  useImperativeHandle(ref, () => ({
    moveBy: (x, y) => circleRef.current!.moveBy(x, y),
    getCenter: () => circleRef.current!.getCenter(),
    setCoords: (x, y) => circleRef.current!.setCoords(x, y),
  }), [])

  useEffect(() => {
    // setCoords clamps this starting position to the right half.
    circleRef.current?.setCoords(740, 200)
  }, [])

  return <Circle ref={circleRef} movementArea="right" />
}

function Puck({ ref }: { ref?: Ref<PuckHandle> }) {
  const circleRef = useRef<CircleHandle>(null)

  useImperativeHandle(ref, () => ({
    getDistance(other: CircleHandle) {
      const center = circleRef.current!.getCenter()
      const otherCenter = other.getCenter()
      return Math.hypot(center.x - otherCenter.x, center.y - otherCenter.y)
    },
  }), [])

  return <Circle ref={circleRef} />
}

export default App
