# makefun-log-secret-redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/oyenn86/makefun-log-secret-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/oyenn86/makefun-log-secret-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Scrubs API keys, email addresses, and 16-digit card numbers from a log file
in pure Node.js (standard library only), leaving every other byte untouched.
In grading it reads `/input/<id>.in` and writes `/output/<id>.out`, applying
the three redactions in order: keys to `[KEY]`, emails to `[EMAIL]`, cards
to `[CARD]`. The file is processed as latin1 (every pattern character is
ASCII, so UTF-8 bytes pass through unchanged), and the email pass uses a
dedicated `@`-anchored scanner instead of a backtracking regex.

## Run it

```sh
mkdir -p /input /output
printf 'user=alice@example.com token=sk_abcdefghijklmnop card=4532-1111-2222-3333 ok=200' > /input/sample.in
node main.ts
cat /output/sample.out
# user=[EMAIL] token=[KEY] card=[CARD] ok=200
```

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
