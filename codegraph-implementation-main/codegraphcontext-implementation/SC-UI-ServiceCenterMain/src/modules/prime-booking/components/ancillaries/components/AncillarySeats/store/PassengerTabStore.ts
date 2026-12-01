import { create } from "zustand"

interface passengerTablistState{
    Activepassenger : string
    setActivePassenger:(passengerId:string)=>void
}

export const UsePassengerTabList = create<passengerTablistState>((set, get)=>({
    Activepassenger:"",
    setActivePassenger:(passengerId)=>set({
        Activepassenger:passengerId
    }),
}))