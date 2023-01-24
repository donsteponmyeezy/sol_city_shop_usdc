import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import ActionBar from './actionBar';
import NoWallet from './noWallet';

export default function UserAccount() {
  const [loggedIn, setLogin] = useState(0);
  const [guest, setGuest] = useState(false);
  const [input, setInput] = useState("");
  const [userName, setUserName] = useState("");
  const [words, setWords] = useState("");
  const [sesh, setSesh] = useState("");
  const wallet = useWallet();

  if (loggedIn === 1 && !wallet.connected) {
    return (<div id="wallet-pls">
    <div>
      <p>Connect your wallet or click below to have one generated for you</p>
      <button type='button' onClick={() => setGuest(true)}>Generate</button>
      </div>
      {guest ? <NoWallet /> : null}
    </div>);
  }

  if (loggedIn === 1 && wallet.connected) {

    return (
      <ActionBar user={userName} sesh={sesh} />
    )

  }

  //Updated throw
  async function login(event) {
    event.preventDefault();
    try {
      const loginFetch = await fetch('https://game.solcitypc.app/Login?' + new URLSearchParams({
        username: userName,
        password: input,
        skin: 'SolCity'
      }))

      if (!loginFetch.ok) {
        const e = new Error('Error Logging In');
        e.name = 'LoginError'
        throw e;
      };

      const accountData = await loginFetch.json();
      setSesh(accountData.SessionId);
      setUserName(accountData.Profile.PlayerInfo.Username);

      setLogin(1);
    } catch (e) {
      console.log(e);
      setWords(e)
    }
  }

  return (
    <div id="login-box">
      <p className='title'>LOGIN</p>
      <p>{words}</p>
      <form onSubmit={login} style={{ display: "contents" }}>
        <label htmlFor="uname">Username</label>
        <input type="text" id="uname" name="uname" value={userName} onChange={(e) => setUserName(e.target.value)} />
        <label htmlFor="pword">Password</label>
        <input type="password" id="pword" name="pword" value={input} onChange={(z) => setInput(z.target.value)} />
        <input className="mybtn" type="submit" value="Submit" style={{ padding: "10px 15px", marginTop: "15px" }} />
      </form>
    </div>
  )
}