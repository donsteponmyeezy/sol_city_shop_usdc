import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';

export default function Account(props) {
	const [nfts, setNFTs] = useState([]);
	const [deposits, setDeposits] = useState([]);
	const { publicKey } = useWallet();

	//Updated throw.
	useEffect(() => {
		const fetchData = async () => {
			const response = await fetch('http://localhost:3001/nfts/account', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ username: props.user })
			});
			if (!response.ok) {
				const e = new Error('You have entered an invalid username or password');
				e.name = 'LoginError'
				throw e;
			  }
			  
			  const data = await response.json();
			setNFTs(data.data.pepes);
			setDeposits(data.data.deposits);
		};
		fetchData().catch(console.error)
	}, [props.user])

	return (
		<>
			<div id="Account" className="tabcontent">
				<div className="box text-align-center">
					<h3>PLAYER:</h3>
					<p>{props.user}</p>
				</div>
				<div className="box text-align-center">
					<h3>$PKR:</h3>
					<p>{props.balance}</p>
				</div>
				<div id="wallet-box" className="box text-align-center">
					<h3>WALLET:</h3>
					<p>{publicKey.toString()}</p>
				</div>

			</div>
			<div id="account" style={{ display: 'flex' }}>
				<div className='box text-align-center' style={{ display: 'flex', flexDirection: 'column', width: 'max-content' }}>
					<h3 style={{ marginBottom: "40px" }}>NFTs</h3>
					{nfts ? nfts.map((ele, index) => {
						return (
							<div id={index} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
								<img src={ele.image} alt='image' style={{ maxWidth: '15%', marginRight: "20px", borderRadius: "5px" }}></img>
								<div style={{ display: 'flex', flexDirection: 'column' }}>
									<p>Name: {ele.name}</p>
									<p>Price: {ele.price}</p>
									<p>{new Date(ele.time).toLocaleString()}</p>
								</div>
							</div>
						)
					}) : null}
				</div>
				<div className='box text-align-center' style={{ display: 'flex', flexDirection: 'column', width: 'max-content' }}>
					<h3 style={{ marginBottom: "40px" }}>Deposits</h3>
					{deposits ? deposits.map((ele, index) => {
						return (
							<p id={index}>Tx: <br /> {ele.signature}<br /> Amount: {ele.price} {ele.type}</p>
						)
					}) : null}
				</div>
			</div>

		</>

	)
}