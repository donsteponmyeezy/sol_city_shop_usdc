import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';
import { createTransferInstruction, TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import PopUp from '../Popup';
import base58 from 'bs58';

export default function DustDepositField(props) {
    const [input, setInput] = useState(0);
    const [dustBalance, setDustBalance] = useState(0);
    const [dustPrice, setDustPrice] = useState(0);
    const [dustAccount, setDustAccount] = useState();
    const [words, setWords] = useState("");
    const [receipt, setReceipt] = useState('');
    const [seen, setSeen] = useState(false);
    const { publicKey, signTransaction } = useWallet();
    const { connection } = useConnection();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const dustData = await fetch("https://price.jup.ag/v1/price?id=DUST&vsToken=USDC").then(data => data.json());
                console.log(dustData);
                setDustPrice((dustData.data.price).toFixed(3));
                const dustMint = new PublicKey('DUSTawucrTsGU8hcqRdHDCbuYhCPADMLM2VcCb8VnFnQ');
                const userTokenAccount = await getAssociatedTokenAddress(dustMint, publicKey);
                await connection.getTokenAccountBalance(userTokenAccount)
                    .then(data => {
                        setDustBalance(data.value.uiAmount);
                        setDustAccount(userTokenAccount);
                    })
                    .catch(() => setDustAccount(userTokenAccount))

            } catch (e) {
                setWords('Error Getting DUST Balance');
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
                    dustAccount,
                    new PublicKey('8oH6HqqTfC7Ji48ezVZ2vE1BX9GWe7x3WuMxtiWsZUyg'),
                    publicKey,
                    input * 1000000000,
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
                    type: "DUST",
                })
            });
            if (!response.ok) {
                const e = new Error("Some error occurred while depositing");
                e.name = 'DustDepositError';
                throw e;
            }

            const data = await response.json();
            setReceipt(data.signature)
            setWords("You've deposited " + input + " DUST.");
            props.setBalance({...props.balances, usdc: props.balances.usdc + data.newBalance});
        } catch (e) {
            console.log(e);
            e.name.includes('DustDepositError') ? setWords(e.message) :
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
                <p className="rel">$DUST Available To Deposit: {dustBalance}</p>
                <label style={{ margin: " 0 10px 12px" }} htmlFor="uname">Enter the total amount of <span className="primary-text">$DUST</span> you are depositing</label>
                <p>DUST deposits are currently estimated to be worth {dustPrice} Chips per 1 DUST</p>
                <p>The exact amount your account will be credited could be different due to market updates</p>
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