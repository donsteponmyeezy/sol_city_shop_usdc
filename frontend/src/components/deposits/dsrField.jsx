import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';
import { createTransferInstruction, TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import PopUp from '../Popup';
import base58 from 'bs58';

export default function DSRDepositField(props) {
    const [input, setInput] = useState(0);
    const [dsrBalance, setDSRBalance] = useState(0);
    const [dsrAccount, setDSRAccount] = useState();
    const [words, setWords] = useState("");
    const [receipt, setReceipt] = useState('');
    const [seen, setSeen] = useState(false);
    const { publicKey, signTransaction } = useWallet();
    const { connection } = useConnection();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const dsrMint = new PublicKey('CbHssNLvTWJKWgiqMwf38bUughYvcZKpX91qdd7qTm6b');
                const userTokenAccount = await getAssociatedTokenAddress(dsrMint, publicKey);
                await connection.getTokenAccountBalance(userTokenAccount)
                    .then(data => {
                        setDSRBalance(data.value.uiAmount);
                        setDSRAccount(userTokenAccount);
                    })
                    .catch(() => setDSRAccount(userTokenAccount))
                
            } catch (e) {
                setWords('Error Getting DSR Balance');
            }
        }

        fetchData().catch(console.error);
    }, [publicKey])

    //Updated transaction
    async function handleDeposit(event) {
        event.preventDefault();
        try {
            if (input <= 0) {
                const e = new Error('Invalid Amount');
                e.name = 'InputError';
                throw e;
            }
            const transaction = new Transaction().add(
                createTransferInstruction(
                    dsrAccount,
                    new PublicKey('Br9p7DiDbFM2XzP5rczRe1ig1DWLqPoMiHqUenu7Uagy'),
                    publicKey,
                    input * 100,
                    [],
                    TOKEN_PROGRAM_ID
                ));

            const recentBlockhash = await connection.getLatestBlockhash();
            transaction.recentBlockhash = recentBlockhash.blockhash;
            transaction.feePayer = publicKey;
            await signTransaction(transaction);
            const serialized = transaction.serialize();
            const encodedTransaction = base58.encode(serialized);

            const response = await fetch("http://localhost:3001/api/nfts/deposits", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    transaction: encodedTransaction,
                    user: props.username,
                    wallet: publicKey.toString(),
                    price: input,
                    type: "DSR",
                })
            });
            if (!response.ok) {
                const e = new Error("Some error occurred while depositing");
                e.name = 'HayDepositError';
                throw e;
            }

            const data = await response.json();
            setReceipt(data.signature)
            setWords("You've deposited " + input + " DSR.");
            props.setBalance({...props.balances, dsr: props.balances.dsr + data.newBalance});
        } catch (e) {
            console.log(e);
            e.name.includes('HayDepositError') ? setWords(e.message) :
                e.name.includes('InputError') ? setWords(e.message) :
                setWords('Error Processing Request');
        }
    }

    return (
        <div>
            <form onSubmit={(event) => {
                setSeen(true);
                setWords('Loading...');
                handleDeposit(event);
            }} style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                zIndex: "2",
                alignItems: "center",
                margin: "30px"
            }}>
                <p className="rel">$DSR Available To Deposit: {dsrBalance}</p>
                <label style={{ margin: " 0 10px 12px" }} htmlFor="uname">Enter the total amount of <span className="primary-text">$DSR</span> you are depositing</label>
                <p>You may deposit $DSR from your wallet into your account to participate in tournaments.</p>
                <input style={{
                    borderRadius: "5px",
                    border: "none",
                    margin: "0 10px 12px"
                }} type="text" inputMode="decimal" id="unum" name="unum" value={input}
                    onChange={(e) => setInput(e.target.value)}
                />

                <input disabled={seen} style={{
                    borderRadius: "5px",
                    border: "none"
                }}
                    id="dep-btn" className='btn-grad' type="submit"
                    value={seen ? "Processing" : "Deposit"}
                />
            </form>
            {seen ? <PopUp toggle={setSeen} toggleWords={setWords} receipt={setReceipt} words={words} sig={receipt} /> : null}
        </div>
    )
}