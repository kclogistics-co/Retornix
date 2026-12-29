import Tickets from "../../panel/soporte/page";
import { Banner } from "../Banner";

export default function Page() {
  return (
    <div className="space-y-5">
      <Banner slug="soporte" />
      <Tickets />
    </div>
  );
}
