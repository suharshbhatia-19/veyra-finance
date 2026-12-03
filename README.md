# VEYRA Finance

An interactive household budgeting tool for India, built by **Suharsh Bhatia** for financial education workshops and self-study.

If a family has ₹12,000 left after bills, how much can go toward a goal while it builds an emergency fund? VEYRA lets you change the numbers, see the trade-off in rupees, and follow the calculation.

[Open the planner on GitHub Pages](https://suharshbhatia-19.github.io/veyra-finance/) · [Run it offline](#run-it-offline) · [How the model works](#how-the-model-works)

![VEYRA Dashboard showing the emergency reserve and monthly decisions for the example household](assets/dashboard.png)

## Try this in two minutes

On **Inputs**, enter ₹60,000 in take-home pay. Enter ₹24,000 for rent, ₹12,000 for groceries, ₹6,000 for utilities and ₹6,000 for transport. Enter **0** for the emergency balance. Add a Travel goal of ₹12,000 due in one month with Standard priority. Leave other spending and transfers blank.

| Select a planning preference | Emergency deposit | Travel payment this month |
| --- | ---: | ---: |
| Goals first | ₹4,000 | ₹8,000 |
| Balanced | ₹6,000 | ₹6,000 |
| Security first | ₹12,000 | ₹0 |

Open **Dashboard** to compare the splits, then **Goal Planner** to see the effect on the deadline. Try raising the emergency balance to ₹2,88,000. This covers six months of the example household’s bills, so the full ₹12,000 can now go toward travel.

These are example amounts. You can use the practice exercise on **How we calculate** without entering personal figures.

## How the model works

- **Budget.** Enter actual income, bills, optional spending and existing transfers. The dashboard reconciles the monthly cash balance and explains each proposed change.
- **Goals and reserves.** Up to ten goals share available cash according to need, priority and the reserve preference. A blank emergency balance marks the forecast provisional. Zero means the reserve is empty.
- **Spending review.** Category guides identify amounts worth reviewing. A household that already covers its commitments, goals and reserve provision can receive a recommended cut of ₹0.
- **Analysis.** Explore income loss, a one-off expense, SIP growth and a single-loan prepayment comparison. Investment returns and future contribution increases are illustrative assumptions.

Regional comparisons use historical rural and urban household expenditure from India’s MoSPI Household Consumption Expenditure Survey. Source dates and calculation details appear inside the app. The category guides and cut limits are internal planning assumptions. Their real-world feasibility requires household testing.

## Run it offline

Download and open `index.html` in a browser. All core calculations and the city directory are included. Household entries clear when the page reloads. The hosted edition can cache public reference data on the device.

## Publish and maintain

Place the contents of this repository at the root of the `main` branch. In **Settings → Pages**, select **Deploy from a branch**, **main**, and **/ (root)**. The planner link above points to this repository’s expected Pages address.

| File | Purpose |
| --- | --- |
| `index.html` | The complete application |
| `data/reference.json` | Reviewed snapshot for the hosted reference refresh |
| `assets/dashboard.png` | Dashboard preview using the example household |
| `tests/planner.cjs` | Calculation and directory checks |

To run the calculation checks locally with Node.js 22 or later:

```sh
node tests/planner.cjs
```

The suite exercises 50,000 synthetic monthly budgets and checks targeted cases for competing goals, reserve protection, loan calculations, step-up contributions and city-to-state mappings.
