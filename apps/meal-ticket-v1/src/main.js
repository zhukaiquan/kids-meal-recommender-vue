import { mealTypes } from "./seed-data.js";

const root = document.getElementById("appRoot");
root.innerHTML = `
  <div class="screen-inner">
    <h1>今天先解决哪一餐？</h1>
    <p>先选早餐、午餐或晚餐，再抽这一餐的饭票。</p>
    <ul>
      ${mealTypes.map((meal) => `<li>${meal.label}</li>`).join("")}
    </ul>
  </div>
`;
