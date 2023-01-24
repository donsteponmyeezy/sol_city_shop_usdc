import React, { useState } from "react";
import WithdrawUSDC from "../withdraws/usdcW";
import WithdrawHAY from "../withdraws/hayW";
import WithdrawDSR from "../withdraws/dsrW";

export default function Withdraw(props) {
  const [field, setField] = useState(0);

  let holder = null;
  switch (field) {
    case 0: holder = <WithdrawUSDC user={props.user} balances={props.balances} session={props.session} setBalances={props.setBalances}/>;
      break;

    case 1: holder = <WithdrawHAY user={props.user} balances={props.balances} session={props.session} setBalances={props.setBalances}/>;
      break;

    case 2: holder = <WithdrawDSR user={props.user} balances={props.balances} session={props.session} setBalances={props.setBalances}/>;
      break;

  }


  return (
    <div>
      <div id="action-buttons">
        <button className="btn-grad" onClick={() => setField(0)}>USDC</button>
        <button className="btn-grad" onClick={() => setField(1)}>HAY</button>
        <button className="btn-grad" onClick={() => setField(2)}>DSR</button>
      </div>
      <div>
        {holder}
      </div>
    </div>
  )
}
