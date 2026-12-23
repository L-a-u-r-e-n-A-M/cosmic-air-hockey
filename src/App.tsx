import { useRef } from 'react'
import type {CircleHandle} from './Circle'
import type {PuckHandle} from './Puck';
import Player from './Player';
import Puck from './Puck';
import Opponent from './Opponent';
import './App.css'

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
        </div>
      </>
  )
}

export default App
