import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

export const PopupOverlay = style({
    position: 'fixed',
    inset: 0,
    zIndex: 999,
    backgroundColor: "transparent",
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
})

export const PopupContainer = style({
    position: 'relative',
    zIndex: 1000,
    width:"70%",
    height:"fit-content",
    maxWidth: 'calc(100vw - 48px)',
    maxHeight: 'calc(100vh - 60px)',
    border:'1px solid #CCCCCC',
    borderRadius:"8px",
    display:"flex",
    flexDirection:"column",
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    boxShadow:'0px 2px 48px #0101013D',
})

export const PopupTopContent = style({
    padding:"20px",
    height:'81px',
    borderBottom:'1px solid #CCCCCC',
})

export const HeaderLabel = style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height:'21px',
    fontSize:'16px',
    fontWeight:'600',
})

export const HeaderText = style({
    width:'300px',
    height:'16px',
    marginTop:'2px',
    fontSize:'12px',
    fontWeight:'400',
    color:'#666666',
})

// ------------------------------------------------

export const PopBodyConatiner = style({
    display:"flex",
    flexDirection:"row",
    flex:1,
})
export const Leftpassengerpanel = style({
    paddingLeft:'20px',
    borderRight:"1px solid #CCCCCC",
    width:'229px',
    alignSelf:'stretch',
})

export const LeftPanelHeader = style({
    padding:'10px 0px 0px  0px',
})

export const passengerHeaderTitle = style({
    fontSize:'12px',
    fontWeight:'bold',
    fontFamily:'Roboto',
})

export const passengerInfoContainer = style({
    padding:'15px 10px',
    borderRadius:'4px',
    fontSize:'12px',
    fontWeight:'bold',
    margin:'10px 10px 10px 0px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor:'pointer',
    border:'1px solid #CCCCCC'
})

export const passengerInfoContainerActive = style({
    padding:'15px 10px',
    borderRadius:'4px',
    fontSize:'12px',
    fontWeight:'bold',
    backgroundColor:themeVars.color.primary2,
    margin:'10px 10px 10px 0px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor:'pointer',
})

export const passengerTitle = style({
    fontSize:'12px',
    fontWeight:'bold',
    fontFamily:'Roboto',
})

export const passengerType = style({
    backgroundColor:"white",
    fontSize:'8px',
    padding:'1.5px',
    borderRadius:"4px",
})
export const RightSeatPanel = style({
    flex:1,
    height:'100%',
    // overflow:'auto',
})

export const ButtonContainer = style({ 
  display:'flex',
  justifyContent:'flex-end',
  gap:"12px",
  padding: '20px 8px 20px 8px'
})