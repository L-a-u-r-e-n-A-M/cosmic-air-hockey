import { useImperativeHandle, useRef, } from 'react';
import type { Ref } from 'react';
import {type CircleHandle} from "./Circle";
import Circle from "./Circle";

function Opponent({ ref, radius = 25 }: { ref?: Ref<CircleHandle>; radius?: number }) {
    const circleRef = useRef<CircleHandle>(null)
    useImperativeHandle(ref, () => ({
        getRadius: () => circleRef.current!.getRadius(),
        getMass: () => circleRef.current!.getMass(),
        resetPosition: () => circleRef.current!.resetPosition(),
        moveBy: (x, y) => circleRef.current!.moveBy(x, y),
        getCenter: () => circleRef.current!.getCenter(),
        setCoords: (x, y) => circleRef.current!.setCoords(x, y),
    }), [])

    return <Circle ref={circleRef} movementArea="right" radius={radius} />
}

export default Opponent;