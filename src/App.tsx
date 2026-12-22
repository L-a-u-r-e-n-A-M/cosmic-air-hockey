import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { Ref } from 'react'
import './App.css'

// types of some necessary functions for Circle
type CircleHandle = {
  moveLeft: () => void
  moveRight: () => void
  moveUp: () => void
  moveDown: () => void
  getCenter: () => { x: number; y: number }
}

// type of the function getDistance for puck, which takes a object of type Circle handle and returns a number (distance)
type PuckHandle = {
  getDistance: (other: CircleHandle) => number
}

function App() {
  return (
    <>
      <Player />
      <Opponent />
      <Puck />
    </>
  )
}

function Circle({ ref }: { ref?: Ref<CircleHandle> }) {
  const [position, setPosition] = useState({ x: 0, y: 0 })

  // useRef is here to access the div DOM element which is returned in the JSX for this function
  const elementRef = useRef<HTMLDivElement>(null)
  const step = 10

  // useImperativeHandle used here so that only the required functions are passed as reference to the parent
  useImperativeHandle(ref, () => {
    function moveLeft() {
      // position is the same as before, but the x position is modified by step
      setPosition(position => ({ ...position, x: position.x - step }))
    }
    function moveRight() {
      setPosition(position => ({ ...position, x: position.x + step }))
    }
    function moveUp() {
      setPosition(position => ({ ...position, y: position.y - step }))
    }
    function moveDown() {
      setPosition(position => ({ ...position, y: position.y + step }))
    }
    function getCenter() {
      const bounds = elementRef.current!.getBoundingClientRect()
      return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
    }
    return { moveLeft, moveRight, moveUp, moveDown, getCenter }
  }, [])

  return (
    <div
      ref={elementRef}
      style={{
        height: 50,
        width: 50,
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    />
  )
}

function Player() {
  // gets info from Circle component
  const circleRef = useRef<CircleHandle>(null)

  // adds a handler for key press
  // useEffect wrapper ensures the handler only is added once
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {

      // returns if the key pressed is unrelated to player movement (Ex: entering a value into a textbox)
      if (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
           event.target.closest('input, textarea, select'))) return

      // the control/command/alt keys are special and the code should not interfere with them
      if (event.ctrlKey || event.metaKey || event.altKey) return

      const circle = circleRef.current
      if (!circle) return

      // maps wasd keys to movement
      switch (event.key.toLowerCase()) {
        case 'a': circle.moveLeft(); break
        case 'd': circle.moveRight(); break
        case 'w': circle.moveUp(); break
        case 's': circle.moveDown(); break
        default: return
      }
      event.preventDefault()
    }

    // adds the handler
    window.addEventListener('keydown', handleKeyDown)

    // removes the handler when the Player component is unmounted
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return <Circle ref={circleRef} />
}

function Opponent() {
  return <Circle />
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
