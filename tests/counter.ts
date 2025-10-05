import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Counter } from "../target/types/counter";
import { expect } from "chai";

describe("counter", () => {
  // Configure the client to use the local cluster
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Counter as Program<Counter>;
  
  // Generate a new keypair for our counter account
  const counterAccount = anchor.web3.Keypair.generate();

  it("Initializes the counter", async () => {
    // Call the initialize instruction
    const tx = await program.methods
      .initialize()
      .accounts({
        counter: counterAccount.publicKey,
        user: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([counterAccount])
      .rpc();

    console.log("✅ Initialize transaction signature:", tx);

    // Fetch the counter account data
    const account = await program.account.counter.fetch(counterAccount.publicKey);
    
    // Verify the count is 0
    expect(account.count.toNumber()).to.equal(0);
    console.log("✅ Counter initialized with count:", account.count.toNumber());
  });

  it("Increments the counter", async () => {
    // Call the increment instruction
    const tx = await program.methods
      .increment()
      .accounts({
        counter: counterAccount.publicKey,
      })
      .rpc();

    console.log("✅ Increment transaction signature:", tx);

    // Fetch the updated counter
    const account = await program.account.counter.fetch(counterAccount.publicKey);
    
    // Verify the count is now 1
    expect(account.count.toNumber()).to.equal(1);
    console.log("✅ Counter incremented to:", account.count.toNumber());
  });

  it("Decrements the counter", async () => {
    // Call the decrement instruction
    const tx = await program.methods
      .decrement()
      .accounts({
        counter: counterAccount.publicKey,
      })
      .rpc();

    console.log("✅ Decrement transaction signature:", tx);

    // Fetch the updated counter
    const account = await program.account.counter.fetch(counterAccount.publicKey);
    
    // Verify the count is back to 0
    expect(account.count.toNumber()).to.equal(0);
    console.log("✅ Counter decremented to:", account.count.toNumber());
  });

  it("Increments multiple times", async () => {
    // Increment 5 times
    for (let i = 0; i < 5; i++) {
      await program.methods
        .increment()
        .accounts({
          counter: counterAccount.publicKey,
        })
        .rpc();
    }

    // Fetch the final count
    const account = await program.account.counter.fetch(counterAccount.publicKey);
    
    // Should be 5 (we were at 0, added 5)
    expect(account.count.toNumber()).to.equal(5);
    console.log("✅ Counter after 5 increments:", account.count.toNumber());
  });
});