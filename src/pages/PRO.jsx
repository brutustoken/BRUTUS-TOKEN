import React, { Component } from "react";
import { withTranslation } from "react-i18next";

class ProviderPanel extends Component {

  componentDidMount() {
    document.title = "Provider Panel | Brutus.Finance";
    const el = document.getElementById("tittle");
    if (el) el.innerText = this.props.i18n.t("Provider Panel");
  }

  render() {
    return (
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="card exchange">
              <div className="card-header d-block">
                <h2 className="heading">Provider Panel</h2>
                <p className="mt-3">
                  This panel has been disabled. The provider management service
                  requires a backend with private credentials that are no longer
                  exposed by this frontend.
                </p>
                <p className="mt-3">
                  If you are a provider and need to manage your settings,
                  please contact support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default withTranslation()(ProviderPanel);