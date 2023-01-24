import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { DSRDepositField, HayDepositField, DustDepositField, ForgeDepositField, SolDepositField, UsdcDepositField } from '../deposits';
import dust from '../../img/dust.png'
import forge from '../../img/forge.png'
import solana from '../../img/solana.png'
import usdc from '../../img/usdc.png'
import hay from '../../img/hay.png'

export default function DepositField(props) {
  const [field, setField] = useState(0);
  const { publicKey } = useWallet();

  let holder = null;
  switch (field) {
    case 0: holder = <SolDepositField username={props.user} balances={props.balances} setBalances={props.setBalances}/>;
      break;

    case 1: holder = <UsdcDepositField username={props.user} balances={props.balances} setBalances={props.setBalances}/>;
      break;

    case 2: holder = <DustDepositField username={props.user} balances={props.balances} setBalances={props.setBalances}/>;
      break;

    case 3: holder = <ForgeDepositField username={props.user} balances={props.balances} setBalances={props.setBalances}/>;
      break;

    case 4: holder = <HayDepositField username={props.user} balances={props.balances} setBalances={props.setBalances}/>;
      break;

    case 5: holder = <DSRDepositField username={props.user} balances={props.balances} setBalances={props.setBalances}/>;
    break;
  }

  return (
    <div id="deposit-area">
      <div id="info-box">
        <h3>Welcome {props.user}!</h3>
        <p>The exchange rate for SOL and POKER are as follows:</p>
        <p>1 $SOL: 1000 $PKR</p>
        <p>1 $POKER: 1 $PKR</p>
        <p id="wallet-address">Wallet: {publicKey.toString()}</p>
      </div>
      <div id="deposit-div" style=
        {{
          display: "flex", backgroundColor: "inherit", flexDirection: "column", alignItems: "center", justifyContent: "center",
          left: "30vw", right: "30vw", top: "30vh", paddingBottom: "25px", color: "white", zIndex: "1"
        }}>
        <div id="logo-div">
                <p>We currently accept $Sol, $USDC, $Dust, and $Forge in exchange for $PKR tokens deposited into your SolCity account.<br></br> You
                  may also deposit $HAY or $DSR from your wallet into your account to participate in tournaments. </p>
                <p>Select your Currency Below: </p>
                <img src={solana} onClick={() => setField(0)} className={ field === 0 ? 'active-img' : 'grey-img'} alt='Solana'></img>
                <img src={usdc} onClick={() => setField(1)} className={ field === 1 ? 'active-img' : 'grey-img'} alt='USDC'></img>
                <img id="dust-img" src={dust}  onClick={() => setField(2)} className={ field === 2 ? 'active-img' : 'grey-img'} alt='DUST'></img>
                <img src={forge} onClick={() => setField(3)} className={ field === 3 ? 'active-img' : 'grey-img'} alt='FORGE'></img>
                <img src={hay} onClick={() => setField(4)} className={ field === 4 ? 'active-img' : 'grey-img'} alt='HAY'></img>
                <img src={hay} onClick={() => setField(5)} className={ field === 5 ? 'active-img' : 'grey-img'} alt='DSR'></img>
            </div>
        {holder}

      </div>
    </div>
  )
} 