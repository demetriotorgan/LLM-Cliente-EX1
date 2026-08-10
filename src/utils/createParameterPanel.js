import { ParameterPanel } from "../ui/ParameterPanel.js";
import { painelContainer } from "../ui/DomHelpers.js";

export function createParameterPanel(session){
    const config = session.getConfig();
    return new ParameterPanel(config, painelContainer)
}