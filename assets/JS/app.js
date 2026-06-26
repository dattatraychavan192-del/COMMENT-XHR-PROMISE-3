const cl = console.log;

const commentForm = document.getElementById("commentForm");
const name = document.getElementById("name");
const email = document.getElementById("email");
const body = document.getElementById("body");
const postId = document.getElementById("postId");
const commentContainer = document.getElementById("commentContainer");

const updateBtn = document.getElementById("updateBtn");
const addButton = document.getElementById("addButton");

let baseURl = "https://jsonplaceholder.typicode.com";

let commentArr = [];

function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

let postUrl = `${baseURl}/comments`;

const spinner = document.getElementById("spinner");

function makeApiCall(methoName, apiURL, body = null) {
  return new Promise((resolve, reject) => {
    let xhr = new XMLHttpRequest();
    xhr.open(methoName, apiURL);
    xhr.send(body ? JSON.stringify(body) : null);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status <= 299) {
        let res = JSON.parse(xhr.response);
        resolve(res);
      } else {
        reject(xhr);
      }
    };
    xhr.onerror = function () {
      reject(xhr.response);
    };
  });
}

function fetcchCards(ele) {
  spinner.classList.remove("d-none");

  return new Promise((resolve, reject) => {
    makeApiCall("GET", postUrl, null)
      .then((res) => {
        creatCards(res);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      })
      .catch((err) => {
        snackbar("something went wrong", "error");
      })
      .finally(() => {
        spinner.classList.add("d-none");
      });
  });
}
fetcchCards();

function creatCards(ele) {
  let result = "";
  ele.forEach((element) => {
    result += `
     <div class="col-md-3 mt-4"   id="${element.id}">
          <div class="card">
            <div class="card-header"><h2>${element.name}</h2></div>
               <div class="card-body">
                <div><strong> ${element.email}</strong></div>
                <div class="mt-4">${element.body}</div>
                <div class="mt-4"><strong>${element.postId}</strong></div>

              </div>
              <div class="card-footer d-flex justify-content-between">

                <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
                Edit
                </button>
                  
                <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
                Delete
                </button>
           </div>
        </div>
      </div>`;
  });
  commentContainer.innerHTML = result;
}

function onSubmitCard(eve) {
  eve.preventDefault();
  spinner.classList.remove("d-none");

  let newObj = {
    name: name.value,
    email: email.value,
    body: body.value,
    postId: postId.value,
  };

  makeApiCall("POST", postUrl, newObj)
    .then((res) => {
      creatSingleCard(newObj);
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });
    })
    .catch((err) => {
      snackbar("something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function creatSingleCard(updateObj) {
  let div = document.createElement("div");
  div.className = "col-md-3 mt-4";
  div.id = updateObj.id;

  div.innerHTML = `
    
      <div class="card">
        <div class="card-header"><h2>${updateObj.name}</h2></div>
          <div class="card-body">
            <div><strong> ${updateObj.email}</strong></div>
            <div class="mt-4">${updateObj.body}</div>
            <div class="mt-4"><strong>${updateObj.postId}</strong></div>

          </div>
          <div class="card-footer d-flex justify-content-between">

            <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
            Edit
            </button>
              
            <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
            Delete
            </button>
         </div>
       </div>
    
    `;
  commentContainer.prepend(div);
  commentForm.reset();
  snackbar("New Post Add successfully", "success");
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-3").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseURl}/comments/${editId}`;
  makeApiCall("GET", editUrl, null)
    .then((res) => {
      name.value = res.name;
      email.value = res.email;
      body.value = res.body;
      postId.value = res.postId;

      addButton.classList.add("d-none");
      updateBtn.classList.remove("d-none");
      spinner.classList.add("d-none");

      commentForm.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    })
    .catch((err) => {
      snackbar("something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function updateCard() {
  spinner.classList.remove("d-none");

  let updateId = localStorage.getItem("editId");

  let updateObj = {
    name: name.value,
    email: email.value,
    body: body.value,
    postId: postId.value,
  };

  let updateUrl = `${postUrl}/${updateId}`;

  makeApiCall("PATCH", updateUrl, updateObj)
    .then((res) => {
      let div = document.getElementById(updateId);

      div.className = "col-md-3 mt-3";
      div.id = updateId;

      div.innerHTML = `
      <div class="card">
      <div class="card-header"><h2>${updateObj.name}</h2></div>
        <div class="card-body">
          <div><strong> ${updateObj.email}</strong></div>
          <div class="mt-4">${updateObj.body}</div>
          <div class="mt-4"><strong>${updateObj.postId}</strong></div>

        </div>
        <div class="card-footer d-flex justify-content-between">

          <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
          Edit
          </button>
            
          <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
          Delete
          </button>
       </div>
     </div>
      `;

      addButton.classList.remove("d-none");
      updateBtn.classList.add("d-none");
      spinner.classList.add("d-none");

      div.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      commentForm.reset();
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });

      snackbar("Comment updated successfully", "success");
    })
    .catch(() => {
      snackbar("Something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function onDelete(ele) {
  spinner.classList.remove("d-none");

  swal
    .fire({
      title: "Are you sure?",
      text: "You won't be able to recover this comment!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    })
    .then((result) => {
      if (result.isConfirmed) {
        let deleteId = ele.closest(".col-md-3").id;

        let deleteUrl = `${postUrl}/${deleteId}`;

        makeApiCall("DELETE", deleteUrl)
          .then(() => {
            document.getElementById(deleteId).remove();

            snackbar("Comment deleted successfully", "success");
          })
          .catch(() => {
            snackbar("Something went wrong", "error");
          })
          .finally(() => {
            spinner.classList.add("d-none");
          });
      }
    });
}

commentForm.addEventListener("submit", onSubmitCard);

updateBtn.addEventListener("click", updateCard);

// data-toggle="tooltip" data-placement="top" title="${element.title}"
