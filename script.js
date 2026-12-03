const form  = document.getElementById("bookForm");
const tittleinput = document.getElementById("title");
const authorinput = document.getElementById("author");
const categoryinput = document.getElementById("category");
const copiesinput = document.getElementById("copies");
const errorMsg  = document.getElementById("emptyBooks")
const clear = document.getElementById("cancelEdit");
const tablebody = document.getElementById("bookTableBody");
const error = document.getElementById("error");
const total = document.getElementById("statTotal");

let booklists  = JSON.parse(localStorage.getItem("books"))||[];
form.addEventListener("submit" , function(e){
    e.preventDefault();
    
    const name = tittleinput.value.trim();
    const person = authorinput.value.trim();
    const type = categoryinput.value.trim();
    const count  = Number(copiesinput.value.trim());
    console.log(name);
    console.log(person);
    console.log(type);
    console.log(count);

    const books = {
        id : Date.now(),
        name : name,
        person : person,
        type : type,
        count : count
    }

    booklists.push(books);
    localStorage.setItem("books",JSON.stringify(booklists));
    render(booklists)
    console.log(books);
});
function render(showBook){
    tablebody.innerHTML="";
    errorMsg.textContent=""
    showBook.forEach(function(book){
        const row = document.createElement("tr");
        row.innerHTML=`
        <td>${book.name}</td>
        <td>${book.person}</td>
        <td>${book.type}</td>
        <td>${book.count}</td>
        <td><button class="deletebtn" data-id="${book.id}">Delete</button></td>`;

        tablebody.appendChild(row);
    });

    for(let i=0; i<booklists.length;i++){
        total.textContent = booklists.length;
    }
}
tablebody.addEventListener("click",function(e){
    if(e.target.classList.contains("deletebtn")){
        const deleted = Number(e.target.dataset.id);
        console.log(deleted)
        booklists = booklists.filter(function(takeOut){
            return takeOut.id !== deleted;
        })
        localStorage.setItem("books",JSON.stringify(booklists))
        render(booklists);
    }
})
clear.addEventListener("click" ,function(e){
    e.preventDefault();

    form.reset();
})
render(booklists);
