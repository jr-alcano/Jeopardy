const NUM_CATEGORIES = 6;
const NUM_QUESTIONS_PER_CAT = 5;
let categories = [];

/** Get NUM_CATEGORIES random category from API.
 *
 * Returns array of category ids
 */
async function getCategoryIds() {
    // Fetch 50 categories from the API
    const res = await axios.get('https://rithm-jeopardy.herokuapp.com/api/categories?count=50');
    // Extract category IDs from the response
    const categoryIds = res.data.map(c => c.id);
    // Randomly select 6 unique category IDs using Lodash
    return _.sampleSize(categoryIds, NUM_CATEGORIES);
}

/** Return object with data about a category:
 *
 *  Returns { title: "Math", clues: clue-array }
 *
 * Where clue-array is:
 *   [
 *      {question: "Hamlet Author", answer: "Shakespeare", showing: null},
 *      {question: "Bell Jar Author", answer: "Plath", showing: null},
 *      ...
 *   ]
 */
async function getCategory(catId) {
    // Fetch category data by ID from the API
    const res = await axios.get('https://rithm-jeopardy.herokuapp.com/api/category?id=' + catId);
    // Format the clues to include a showing property
    let clues = res.data.clues.map(clue => ({ question: clue.question, answer: clue.answer, showing: null }));
    return { title: res.data.title, clues: clues };
}

/** Fill the HTML table#jeopardy with the categories & cells for questions. */
async function fillTable() {
    const $table = $("#jeopardy");
    $table.empty();

    // Create header row
    let $thead = $("<thead>");
    let $headRow = $("<tr>");
    for (let category of categories) {
        $headRow.append($("<th>").text(category.title));
    }
    $thead.append($headRow);
    $table.append($thead);

    // Create body rows
    let $tbody = $("<tbody>");
    for (let i = 0; i < NUM_QUESTIONS_PER_CAT; i++) {
        let $row = $("<tr>");
        for (let j = 0; j < NUM_CATEGORIES; j++) {
            $row.append($("<td>").text("?").attr("data-category", j).attr("data-question", i).on("click", handleClick));
        }
        $tbody.append($row);
    }
    $table.append($tbody);
}

/** Handle clicking on a clue: show the question or answer.
 *
 * Uses .showing property on clue to determine what to show:
 * - if currently null, show question & set .showing to "question"
 * - if currently "question", show answer & set .showing to "answer"
 * - if currently "answer", ignore click
 * */
function handleClick(evt) {
    const $cell = $(evt.target);
    const categoryIdx = $cell.data("category");
    const questionIdx = $cell.data("question");
    const clue = categories[categoryIdx].clues[questionIdx];

    // Display question or answer based on the current state
    if (!clue.showing) {
        $cell.text(clue.question);
        clue.showing = "question";
    } else if (clue.showing === "question") {
        $cell.text(clue.answer);
        clue.showing = "answer";
    }
}

/** Show loading spinner */
function showLoadingView() {
    $("#spinner").show();
    $("#jeopardy").hide();
}

/** Hide loading spinner */
function hideLoadingView() {
    $("#spinner").hide();
    $("#jeopardy").show();
}

/** Start game:
 *
 * - get random category Ids
 * - get data for each category
 * - create HTML table
 */
async function setupAndStart() {
    showLoadingView();
    const categoryIds = await getCategoryIds();
    categories = [];
    for (let id of categoryIds) {
        categories.push(await getCategory(id));
    }
    hideLoadingView();
    fillTable();
}

/** On click of start / restart button, set up game. */
$("#restart").on("click", setupAndStart);

$(document).ready(function() {
    setupAndStart();
});
