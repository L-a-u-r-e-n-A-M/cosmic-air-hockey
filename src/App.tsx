import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { Ref } from 'react'
import './App.css'

type CircleHandle = {
  moveLeft: () => void
  moveRight: () => void
  moveUp: () => void
  moveDown: () => void
  getCenter: () => { x: number; y: number }
}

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
  const elementRef = useRef<HTMLDivElement>(null)
  const step = 10

  useImperativeHandle(ref, () => {
    function moveLeft() {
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
  const circleRef = useRef<CircleHandle>(null)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
           event.target.closest('input, textarea, select'))) return
      if (event.ctrlKey || event.metaKey || event.altKey) return

      const circle = circleRef.current
      if (!circle) return
      switch (event.key.toLowerCase()) {
        case 'a': circle.moveLeft(); break
        case 'd': circle.moveRight(); break
        case 'w': circle.moveUp(); break
        case 's': circle.moveDown(); break
        default: return
      }
      event.preventDefault()
    }

    window.addEventListener('keydown', handleKeyDown)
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
