const eventsDiv = document.getElementById("events");
const registrationsDiv = document.getElementById("registrations");

async function addEvent() {
    console.log("Button clicked");

    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;
    const date = document.getElementById("date").value;
    const location = document.getElementById("location").value;

    const response = await fetch("/events", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title,
            description,
            date,
            location
        })
    });

    const data = await response.json();

    alert(data.message);

    loadEvents();
}

async function loadEvents(){
const response = await fetch("/events");
const events = await response.json();
eventsDiv.innerHTML="";
events.forEach(event=>{

eventsDiv.innerHTML += `
<div class="card">

<h2>🎉 ${event.title}</h2>
<p>${event.description}</p>
<p>📅 <strong>Date:</strong> ${event.date}</p>
<p>📍 <strong>Location:</strong> ${event.location}</p>

<input
id="name${event.id}"
placeholder="👤 Your Name">

<input
id="email${event.id}"
placeholder="📧 Your Email">

<button onclick="register(${event.id})">
Register Now 🚀
</button>

<button
onclick="deleteEvent(${event.id})"
style="margin-top:10px;background:#ef4444;">
Delete Event
</button>

</div>
`;

});

}

async function register(eventId){
const user_name=document.getElementById(
`name${eventId}`
).value;
const user_email=document.getElementById(
`email${eventId}`
).value;
const response=await fetch(
"/registrations",

{

method:"POST",
headers:{

"Content-Type":"application/json"

},

body:JSON.stringify({
user_name,
user_email,
event_id:eventId

})

}

);

const data=await response.json();
alert(data.message);

}
async function loadRegistrations(){
const email=document.getElementById(
"searchEmail"
).value;

const response=await fetch(
`/registrations/${email}`

);

const registrations=await response.json();
registrationsDiv.innerHTML="";
registrations.forEach(reg=>{
registrationsDiv.innerHTML+=`
<div class="registration">
<h3>${reg.title}</h3>
<p>${reg.date}</p>
<p>${reg.location}</p>

<button
onclick="cancel(${reg.id})">

Cancel

</button>

</div>

`;

});

}

async function deleteEvent(id){

    const confirmation = confirm("Delete this event ?");

    if(!confirmation) return;

    await fetch(`/events/${id}`,{

        method:"DELETE"

    });

    loadEvents();

}

async function cancel(id){
await fetch(

`/registrations/${id}`,

{

method:"DELETE"

}

);

alert("Registration Cancelled");
loadRegistrations();

}

loadEvents();