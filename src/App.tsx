import { useCallback, useRef, useState } from 'react'
import type {CircleHandle} from './Circle'
import type {PuckHandle} from './Puck';
import Player from './Player';
import Puck from './Puck';
import Opponent from './Opponent';
import './App.css'

type PointsTotal = { player: number; opponent: number }
type OnScore = (playerPoints: number, opponentPoints: number) => void

function App() {
  const [points, setPoints] = useState<PointsTotal>({ player: 0, opponent: 0 })

  // Keep this callback stable so scoring does not restart Puck's animation loop.
  const handleScore = useCallback<OnScore>((playerPoints, opponentPoints) => {
    setPoints(previous => ({
      player: previous.player + playerPoints,
      opponent: previous.opponent + opponentPoints,
    }))
  }, [])

  return (
    <>
      <Points points={points} />
      <Container onScore={handleScore} />
    </>
  )
}

function Points({ points }: { points: PointsTotal }) {
    return(
        <>
            <h2>Points</h2>
            <p>Player 1: {points.player}</p>
            <p>Player 2: {points.opponent}</p>
        </>
    )
}

function Container({ onScore }: { onScore: OnScore }) {
  const playerRef = useRef<CircleHandle>(null)
  const opponentRef = useRef<CircleHandle>(null)
  const pausedRef = useRef(false)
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
                    margin: auto;
                    background-image: url(assets/Stars.png);
                    background-repeat: repeat;
                }`}
        </style>
        <div id='container'>
          <Player pausedRef={pausedRef} ref={playerRef} />
          <Opponent pausedRef={pausedRef} ref={opponentRef} />
          <Puck pausedRef={pausedRef} ref={puckRef} playerRef={playerRef} opponentRef={opponentRef} onScore={onScore} />
        </div>
      </>
  )
}

export default App
