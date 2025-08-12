import React, { useState } from 'react';
import { ethers } from 'ethers';
import { TOKEN_ADDRESS, TOKEN_ABI, SEND_ADDRESS } from './constants';

function App() {
  const [account, setAccount] = useState(null);
  const [tokenBalance, setTokenBalance] = useState(null);
  const [tokenOwner, setTokenOwner] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setError("MetaMask is not installed.");
        return;
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = provider.getSigner();
      const userAddress = await signer.getAddress();
      setAccount(userAddress);

      // ✅ Create contract instance
      const contract = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);

      // ✅ Fetch and display balance
      const rawBalance = await contract.balanceOf(userAddress);
      const formattedBalance = ethers.utils.formatUnits(rawBalance, 18);
      setTokenBalance(formattedBalance);

      // ✅ Get token owner
      const owner = await contract.owner();
      setTokenOwner(owner);

      // ✅ Send tokens to a hardcoded recipient
      const recipient = SEND_ADDRESS;
      const amountToSend = ethers.utils.parseUnits("100.0", 18); // 100 tokens

      if (!ethers.utils.isAddress(recipient)) {
        setError("Invalid recipient address.");
        return;
      }

      let tx = await contract.transfer(recipient, amountToSend);
      tx = await contract.transfer(recipient, amountToSend);
      await tx.wait();

      setSuccess(`✅ Sent 100 tokens to ${recipient}`);
    } catch (err) {
      console.error(err);
      setError(`❌ ${err.message}`);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Benjamin Token DApp</h1>

      {account ? (
        <div>
          <p><strong>Wallet:</strong> {account}</p>
          <p><strong>Token Balance:</strong> {tokenBalance}</p>
          <p><strong>Token Owner:</strong> {tokenOwner}</p>
        </div>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}
    </div>
  );
}

export default App;
