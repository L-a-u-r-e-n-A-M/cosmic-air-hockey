import {useCallback, useRef, useState, useEffect} from 'react'
import type {CircleHandle} from './Circle'
import type {PuckHandle} from './Puck';
import Player from './Player';
import Puck from './Puck';
import Opponent from './Opponent';
import sayings from './Sayings.ts';
import './App.css'
import goalImage from '../assets/GOAL.png'
import starsImage from '../assets/Stars.png'
import {Synth} from "beepbox";

type PointsTotal = { player: number; opponent: number }
type OnScore = (playerPoints: number, opponentPoints: number) => void

function App() {
  const [showGoal, setShowGoal] = useState(false)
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
        <Points points={points} showGoal={showGoal} />
        <Container onScore={handleScore} onGoalChange={setShowGoal} />
        <Music/>
        <Hints/>
    </>
  )
}

function Music() {
    const synthRef = useRef<Synth | null>(null)

    useEffect(() => {
        const synth = new Synth("9n31s6k0l00e0ct0Ya7g0cj07r2i0o432T1v1u61f0qwx10v311d08A5F2B6Q0530Pf636E2b677T1v1u61f0qwx10v311d08A5F2B6Q0530Pf636E2b677T6v1u74f10q8q00d03W4E122T4v1uf0f0q011z6666ji8k8k3jSBKSJJAArriiiiii07JCABrzrrrrrrr00YrkqHrsrrrrjr005zrAqzrjzrrqr1jRjrqGGrrzsrsA099ijrABJJJIAzrrtirqrqjqixzsrAjrqjiqaqqysttAJqjikikrizrHtBJJAzArzrIsRCITKSS099ijrAJS____Qg99habbCAYrDzh00E0b4h0h42d5oid18R5hlw00000000000000000p254FDMRk3jjjpjljjjnjljjjnjljjjEidBddJtttddtJJJddBtttddu5mi5JJZRdldlZZZZddarnWFDMldldcznnnjjn2OdJJJetPlJJJllJtlllJlllQz9kQOddczO5dd5dvxaqGCq_xiJmNiTldHVaAqrdaFCR-GGHgAAejq_6ntCWvCltWXmppJvLlZpkBd7QEwWpayCCiEFFJFAaII8V4zAhQNW0Z1vBQ4t2p-sAD0Aqqc18Sqcyidd6jhAihV97AihVaoO6oO9FD9O9FCPjy5a9pD9CCsCqpOpFD9CCsCqpOpFD9CCqr789D8Edv8Oa3n0")
        synthRef.current = synth

        return () => {
            synth.pause()
            synthRef.current = null
        }
    }, [])

    function togglePlay() {
        const synth = synthRef.current
        if (!synth) return

        if (synth.playing) {
            synth.pause()
        } else {
            synth.play()
        }
    }
    return(
        <button style={{width: "806px", margin: "0 auto"}} onClick={togglePlay}>Pause/Play Music</button>
    )

}

function Hints() {
    let [index, setIndex] = useState(0);
    useEffect(() =>{
        const interval = setInterval(() =>{
            if (index < sayings.length - 1){
                setIndex(index + 1);
            } else {
                setIndex(0);
            }
        }, 20000);

        return () => {
            clearInterval(interval);
        }
    }, [index])

    return(<div style={{margin: '2px auto 0'}}><p style={{ width:'806px', textAlign: 'left'}}>{sayings[index]}</p></div>)
}

function Points({ points, showGoal }: { points: PointsTotal; showGoal: boolean }) {
    return(
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '800px', maxWidth: '100%', margin: '0 auto' }}>
                <p>Player 1: {points.player} points</p>
                <p>Player 2: {points.opponent} points</p>
            </div>
            {showGoal && <img style={{width: "400px", height: "200px", margin: "8px auto 0"}} src={goalImage} alt="Goal!" />}
        </>
    )
}

function Container({ onScore, onGoalChange }: { onScore: OnScore; onGoalChange: (show: boolean) => void }) {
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
                    margin: 12px auto 0;
                    background-image: url("${starsImage}");
                    background-repeat: repeat;
                }`}
        </style>
        <div id='container'>
          <Player pausedRef={pausedRef} ref={playerRef} />
          <Opponent pausedRef={pausedRef} ref={opponentRef} />
          <Puck pausedRef={pausedRef} ref={puckRef} playerRef={playerRef} opponentRef={opponentRef} onScore={onScore} onGoalChange={onGoalChange} />
        </div>
      </>
  )
}

export default App
