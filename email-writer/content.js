console.log("email-writer extension ");


function findComposeToolbar() {
    const selectors=['.btC','.aDh','[role="toolbar"]','.gU.Up'];
    for(const selector of selectors){
        const toolbar=document.querySelector(selector);
        if(toolbar){
            return toolbar;
        }
        
    }
    return null;
}
function createAIbutton(){
    const button=document.createElement('button');
    button.type = "button";
    button.className="T-I J-J5-Ji aoO v7 T-I-atl L3";
    button.style.marginRight="8px";
    button.textContent="AI Reply";
    /*button.setAttribute("role","button");*/
    button.setAttribute("data-tooltip","AI Reply");
    return button;
    
}

function getEmailContent() {
    const selectors = ['.h7', '.a3s.aiL','.gmail_quote' ,'[role="presentation"]'];

    for(const selector of selectors){
        const content=document.querySelector(selector);
        if (content) {
            return content.innerText.trim();
        }
       
    }
     return '';
}


function injectButton() {
    const existingButton = document.querySelector('.ai-reply-button');
    if (existingButton) {
        existingButton.remove(); 
    }

    const toolbar=findComposeToolbar();
    if (!toolbar) {
        console.log("no toolbar");
        return;
    }

    console.log("toolbar");

    const button= createAIbutton();
    button.classList.add('ai-reply-button');

    button.addEventListener('click',async (e)=>{
        try{
            e.preventDefault();
            button.textContent="Generating...";
            button.disabled=true;

            const emailContent = getEmailContent();

            const response=await fetch('http://localhost:8080/api/email/generate', {
                method: 'POST',
                headers: { 'Content-Type':'application/json' },
                body:JSON.stringify({
                    emailContent:emailContent,
                    tone:"professional"
                })
            });

            if (!response.ok) {
                throw new Error('API request Failed');
                
            }
            const generatedReply=await response.text();
            const composeBox=document.querySelector('[role="textbox"][g_editable="true"]');


            if (composeBox) {
                composeBox.focus();
                document.execCommand('insertText',false,generatedReply);
            }
            else{
                console.error("compose box was not found")
            }

        }catch(error){
            console.error("Error generating AI reply:", error);
        }
        finally{
            button.textContent='AI Reply';
            button.disabled=false;
        }

    })

    toolbar.insertBefore(button,toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh, .btC, [role="dialog"]') || node.querySelector('.aDh, .btC, [role="dialog"]'))
        );
        if (hasComposeElements) {
            console.log("Compose window detected");
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, { childList: true, subtree: true });