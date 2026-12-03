export function generateShades(hex: string, weights: number[]){
    const r = parseInt(hex.slice(1,3),16)
    const g = parseInt(hex.slice(3,5),16)
    const b = parseInt(hex.slice(5,7),16)

    return weights.map(weight=>{
        const mix = (colorChanel: number)=>{
            const channelResult = Math.round(colorChanel*weight+255*(1-weight));
            return channelResult.toString(16).padStart(2,'0');
        }
        return `#${mix(r)}${mix(g)}${mix(b)}`.toUpperCase()
    })
}