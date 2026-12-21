![RPC Pulse — check chain IDs, block heights and latency](banner.png)

**English** · [Tiếng Việt](README.vi.md)

If a wallet shows an old balance or an app keeps loading, one useful first step is to check the RPC endpoint. RPC Pulse asks the endpoint which network it serves and what block it sees. It shows the time each response took on your connection. No wallet, account, install or API key is required for the built-in checks.

## Try it

1. Choose **Code → Download ZIP** on GitHub, extract the archive, then open **index.html** in a modern browser. Keep the extracted files together.
2. Choose **Pharos** to compare three providers on the same network. Choose **Try demo** for a walkthrough with fictional data, or **Run checks** to contact the selected endpoints.
3. Expand a row with the arrow to see the returned chain ID, individual timings and a suggested next step. The copy button copies the URL. **Export JSON** saves the current results locally.

Use **Add RPC** to test a trusted public HTTPS URL against one of the five expected networks. Add up to three per tab. Expand a custom row to remove it. Changing the network filter clears the current measurements. Save your report first if you need it.

## What a check measures

- Each run sends one [eth_chainId](https://eips.ethereum.org/EIPS/eip-695) request per selected endpoint. A mismatch stops that check.
- On a match, the tool makes three sequential [eth_blockNumber](https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_blocknumber) requests. It displays the block from the last successful read and the **median** of the three round-trip times. For example, readings of 90, 430 and 100 ms give a median of 100 ms.
- A request times out after five seconds. Three endpoints can run concurrently. There are no retries or background polls. A failed read stops the sequence and leaves the median blank. A full latency bar means 500 ms or more.
- A passing result confirms the expected ID and three valid replies. A node can still be behind or misreport data. Compare heights only within one network. A small difference is possible because reads happen at different times.

## Mainnet presets

| Network | Chain ID | Public endpoints | Reference |
| --- | ---: | --- | --- |
| Pharos | 1672 | `rpc.pharos.xyz`, `pharos.drpc.org`, `infra.originstake.com/pharos/evm` | [ChainList](https://chainlist.org/chain/1672) |
| Monad | 143 | `rpc.monad.xyz` | [Monad Developers](https://github.com/monad-developers) |
| Ethereum | 1 | `ethereum-rpc.publicnode.com` | [PublicNode](https://ethereum.publicnode.com/) |
| Base | 8453 | `mainnet.base.org` | [Base](https://docs.base.org/base-chain/api-reference/ethereum-json-rpc-api/eth_chainId) |
| BNB Chain | 56 | `bsc-dataseed.bnbchain.org` | [BNB Chain](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/) |

Public providers may change their URLs, enforce rate limits or restrict browser requests. Check the provider's current documentation before relying on an endpoint. This is an independent community tool.

## When a check fails

| Result | Next step |
| --- | --- |
| Wrong chain | Compare the expected ID with the returned ID in the row details. Check the network and URL before using it. |
| Unreachable | Check connectivity and try the CLI for a preset. A browser can block a response because of CORS, including when opening a file locally. |
| Timeout or rate limit | Wait and try again. Compare another provider for the same chain. |
| Denied or HTTP error | Verify that the endpoint allows public access and accepts POST requests at this path. |
| Invalid reply or RPC error | Confirm that the URL points to an EVM JSON-RPC service supporting both methods. |

### Optional terminal check

Use Node.js 22 or newer in the extracted folder. The CLI uses the same measurement code as the browser. No package installation is needed.

```sh
node check.cjs pharos
node check.cjs all --json
node check.cjs --help
node --test rpc.test.cjs
```

The default is Pharos. Other filters are `monad`, `ethereum`, `base` and `bnb`. Exit codes are `0` for all passed, `1` for one or more unsuccessful checks and `2` for a usage or runtime error. Tests use synthetic responses and run offline.

## Sharing a report

When support asks which RPC failed, you can send a short message in English or Vietnamese.

1. After running checks, choose **Support report**.
2. Pick the language for the message. This leaves your interface language and measurements unchanged.
3. Review the preview and choose **Copy support report**. If the browser blocks clipboard access, copy the selected text manually. Paste it into your support chat when ready.

A report groups results by network. It shows public preset hosts, replaces custom addresses with numbered labels and leaves out raw error messages. Creating or copying the preview makes no further RPC calls and sends no messages. Here is a fictional example.

```text
RPC Pulse · DEMO · Sample data

Pharos (ID 1672) · 3/3 passed
• rpc.pharos.xyz · Passed · 73 ms · #25708344
• pharos.drpc.org · Passed · 119 ms · #25708344
• infra.originstake.com · Passed · 185 ms · #25708343
```

### JSON export

Demo reports have `mode: "DEMO"` and a null timestamp. Live reports include a UTC timestamp. Chain IDs and block heights are decimal strings to preserve large values. Reports omit custom URLs and raw provider messages. Review a report before posting it.

RPC providers see normal network metadata, including your IP address. The app has no analytics and does not store addresses across reloads. Only use public URLs you trust. Never enter a private key, seed phrase or API key. URL validation checks the format only. Do not run the checker as a public proxy for untrusted input.

## Contributing

To add a network, update `networks` in **rpc.js**, its icon and sample in **app.js**, and both README tables. Include a public source for its chain ID and URL. Run the offline tests and check the English and Vietnamese interfaces. For a bug report, include the network, browser or Node version, observed status and steps to reproduce. Remove private URLs or tokens first.

[MIT license](LICENSE)
