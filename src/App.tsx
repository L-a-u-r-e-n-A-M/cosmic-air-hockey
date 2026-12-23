import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { Ref, RefObject } from 'react'
import './App.css'

// types of some necessary functions for Circle
type CircleHandle = {
  getRadius: () => number
  resetPosition: () => void
  setCoords: (x: number, y:number) => void,
  getCenter: () => { x: number; y: number },
  moveBy: (x: number, y: number) => void
}

// type of the function getDistance for puck, which takes a object of type Circle handle and returns a number (distance)
type PuckHandle = CircleHandle & {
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
          <Puck ref={puckRef} playerRef={playerRef} opponentRef={opponentRef} />
          <DisplayDistance playerRef={playerRef} opponentRef={opponentRef} puckRef={puckRef} />
        </div>
      </>
  )
}

// when putting this component in something else (Player, Opponent, Puck), you can define the movement area and radius
function Circle({ ref, movementArea = 'full', radius = 25 }: {
  // types
  ref?: Ref<CircleHandle>
  radius?: number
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
        maxX: Math.max(minX, rightEdge - element.offsetWidth),
        maxY: Math.max(0, container.clientHeight - element.offsetHeight),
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
    return { moveBy, getCenter, setCoords, resetPosition, getRadius: () => radius }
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

function Player({ ref, radius = 25 }: { ref?: Ref<CircleHandle>; radius?: number }) {

  // Share the Circle handle while retaining access for keyboard movement.
  const circleRef = useRef<CircleHandle>(null)
  useImperativeHandle(ref, () => ({
    getRadius: () => circleRef.current!.getRadius(),
    resetPosition: () => circleRef.current!.resetPosition(),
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

  return <Circle ref={circleRef} movementArea="left" radius={radius} />
}

function Opponent({ ref, radius = 25 }: { ref?: Ref<CircleHandle>; radius?: number }) {
  const circleRef = useRef<CircleHandle>(null)
  useImperativeHandle(ref, () => ({
    getRadius: () => circleRef.current!.getRadius(),
    resetPosition: () => circleRef.current!.resetPosition(),
    moveBy: (x, y) => circleRef.current!.moveBy(x, y),
    getCenter: () => circleRef.current!.getCenter(),
    setCoords: (x, y) => circleRef.current!.setCoords(x, y),
  }), [])

  return <Circle ref={circleRef} movementArea="right" radius={radius} />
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

export default App
