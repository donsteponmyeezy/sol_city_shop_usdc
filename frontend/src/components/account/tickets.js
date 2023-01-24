import React, { useState, useEffect } from 'react';
import { getAssociatedTokenAddress, createTransferInstruction, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';

const mintOne = new PublicKey('GQyTWsALwkA4w1pwhyUdHSMmwTywBoZN7ixqMtSHzZRT');
const mintTwo = new PublicKey('3PzFGDAb6VL42b1hU3PekuXKUVaG9xqoCay8yqhic2iR');
const houseTokenOne = new PublicKey('9DWKYj6QAMjLZBxNmrQ9RcjWey82sk1H6hsfFt5vNawk');
const houseTokenTwo = new PublicKey('DNhTB1FTsDWryrkUrB9LoPzcxwgLTvnZAKzSG9Bie4E8');

export default function Tickets(props) {
  const [tokenOne, setTokenOne] = useState(0);
  const [tokenTwo, setTokenTwo] = useState(0);
  const [tokenOneAccount, setAccountOne] = useState();
  const [tokenTwoAccount, setAccountTwo] = useState();
  const [wordsone, setWord] = useState();
  const [wordstwo, setWords] = useState();
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const userName = props.userName

  useEffect(() => {
    const fetchData = async () => {
      const userTOne = await getAssociatedTokenAddress(mintOne, publicKey);
      const userTTwo = await getAssociatedTokenAddress(mintTwo, publicKey);
      try {
        const amountOne = await connection.getTokenAccountBalance(userTOne);
        setTokenOne(amountOne.value.uiAmount);
        setAccountOne(userTOne);
      } catch (e) {
        setTokenOne(0);
      }
      try {
        const amountTwo = await connection.getTokenAccountBalance(userTTwo);
        setTokenTwo(amountTwo.value.uiAmount);
         setAccountTwo(userTTwo);
      } catch (e) {
        setTokenTwo(0)
      }
    }
    fetchData().catch(console.error);
  }, [publicKey])

  //Updated throw
  async function handleTicketOne(event) {
    event.preventDefault();
    try {
      const transaction = new Transaction().add(
        createTransferInstruction(
          tokenOneAccount,
          houseTokenOne,
          publicKey,
          1000000000,
          [],
          TOKEN_PROGRAM_ID
        ));
      const signature = await sendTransaction(transaction, connection)
      const response = await fetch("http://localhost:3001/api/nfts/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          signature: signature,
          user: userName,
          type: "110",
        })
      });

      if (!response.ok) {
        const e = new Error('Some error occurred while redeeming the token');
        e.name = 'TokenRedeemError';
        throw e;
      }
    
      setWord('Success!');
    } catch (e) {
      setWord(e);
    }
  }

  //Updated throw
  async function handleTicketTwo(event) {
    event.preventDefault();
    try {
      const transaction = new Transaction().add(
        createTransferInstruction(
          tokenTwoAccount,
          houseTokenTwo,
          publicKey,
          1000000000,
          [],
          TOKEN_PROGRAM_ID
        ));
      const signature = await sendTransaction(transaction, connection);
      const response = await fetch("http://localhost:3001/api/nfts/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          signature: signature,
          user: userName,
          type: "1100",
        })
      });

      if (!response.ok) {
        const e = new Error('Some error occured while redeeming the token');
        e.name = 'TokenRedeemError';
        throw e;
      }
    
      setWords('Success!');
    } catch (e) {
      setWords(e);
    }
  }
  return (
    <div id="tickets" className="container">
      <div className="container">
        <p className="rel">$110 Tokens to Redeem: {tokenOne}</p>
        <p>100 + 10 PKR Ticket</p>
        {tokenOne === 0 ? <button className="btn-grad" disabled={true}>No Tokens To Redeem</button>
          : <button className="btn-grad" onClick={handleTicketOne}>Redeem 1 Token</button>}
          <p>{wordsone}</p>
      </div>
      <div className="container">
        <p className="rel">$1100 Tokens to Redeem: {tokenTwo}</p>
        <p>1000 + 100 PKR Ticket</p>
        {tokenTwo === 0 ? <button className="btn-grad" disabled={true}>No Tokens To Redeem</button>
          : <button className="btn-grad" onClick={handleTicketTwo}>Redeem 1 Token</button>}
          <p>{wordstwo}</p>
      </div>
    </div>
  )
}