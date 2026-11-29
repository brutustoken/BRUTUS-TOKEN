import React, { Component } from "react";
import { withTranslation } from "react-i18next";

import { config } from "../config/env";

class EnergyRental extends Component {

  componentDidMount() {
    const { t } = this.props;
    document.title = "B.F | Energy Rental";
    const el = document.getElementById("tittle");
    if (el) el.innerText = t("ebot.tittle");
  }

  render() {
    return (
      <>
        <div className="row">
          <div className="col-md-12 text-center">
            <h1>Energy &amp; Bandwidth Rental</h1>
          </div>
        </div>

        <div className="row mt-4">
          <div className="col-lg-8 mx-auto">
            <div className="card">
              <div className="card-body text-center p-5">
                <h2 className="heading">Service temporarily unavailable</h2>
                <p className="mt-3">
                  The energy rental service has been suspended while we complete
                  a security review. No backend calls are made from this page.
                </p>
                <p className="mt-3">
                  You can still interact directly with the smart contracts from
                  the other sections of the platform (BRUT, BRST, BRGY, BRLT,
                  Wallet, Bulk Send).
                </p>
                <div className="mt-4">
                  <p><b>Rental operator contract:</b>{" "}
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={"https://tronscan.org/#/contract/" + config.WALLET_DEFAULT + "/code"}
                    >
                      {config.WALLET_DEFAULT}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
}

const EnergyRentalWithTranslation = withTranslation()(EnergyRental);

export default EnergyRentalWithTranslation;