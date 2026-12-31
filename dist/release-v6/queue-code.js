/* Standalone C99 examples for the four queue representations. */
(function(root){
function program(type,initial,value,operation,index){
 const ring=type==='circular'||type==='deque',priority=type==='priority',deque=type==='deque';
 const vals=(Array.isArray(initial)?initial:[]).map(Number).filter(Number.isInteger).slice(0,6);
 const seed=vals.length?vals.join(', '):'0';
 const start=ring?Math.max(0,Math.min(5,Number(index)||0)):0;
 const x=Number.isInteger(+value)?+value:40;
 const head='#include <stdio.h>\n#define CAP 6\nint q[CAP], front = -1, rear = -1, count = 0;\n\nvoid init(void) { front = rear = -1; count = 0; }\n';
 const enq=priority?`
int enqueue(int x) {
    if (count == CAP) return 0;
    int i = count - 1;
    while (i >= 0 && q[i] < x) {
        q[i+1] = q[i]; i--;
    }
    q[i+1] = x;
    front = 0; rear = count; count++;
    return 1;
}
`:`
int enqueue(int x) {
    if (${ring?'count == CAP':'rear == CAP-1'}) return 0;
    if (count == 0) front = rear = 0;
    else rear = ${ring?'(rear + 1) % CAP':'rear + 1'};
    q[rear] = x;
    count++;
    return 1;
}
`;
 const deq=priority?`
int dequeue(int *out) {
    if (count == 0) return 0;
    *out = q[0];
    for (int i = 0; i < count-1; i++)
        q[i] = q[i+1];
    count--;
    front = count ? 0 : -1; rear = count-1;
    return 1;
}
`:`
int dequeue(int *out) {
    if (count == 0) return 0;
    *out = q[front];
    count--;
    if (count == 0) front = rear = -1;
    else front = ${ring?'(front + 1) % CAP':'front + 1'};
    return 1;
}
`;
 const ends=deque?`
int insertFront(int x) {
    if (count == CAP) return 0;
    if (count == 0) front = rear = 0;
    else front = (front + CAP - 1) % CAP;
    q[front] = x; count++;
    return 1;
}
int deleteRear(int *out) {
    if (count == 0) return 0;
    *out = q[rear]; count--;
    if (count == 0) front = rear = -1;
    else rear = (rear + CAP - 1) % CAP;
    return 1;
}
`:'';
 const other=`
int search(int key) {
    if (count == 0) return -1;
    int i = front;
    for (int k = 0; k < count; k++) {
        if (q[i] == key) return i;
        i = ${ring?'(i + 1) % CAP':'i + 1'};
    }
    return -1;
}
int peek(int *out) {
    if (count == 0) return 0;
    *out = q[front]; return 1;
}
void display(void) {
    printf("front=%d rear=%d count=%d\\n", front, rear, count);
    int i = front;
    for (int k = 0; k < count; k++) {
        printf("%d ", q[i]);
        i = ${ring?'(i + 1) % CAP':'i + 1'};
    }
    puts("");
}
`;
 const setup=ring&&operation!=='create'?`
    /* Set an example's occupied slots to demonstrate wraparound. */
    for (int k = 0; k < ${vals.length}; k++) {
        int i = (${start} + k) % CAP; q[i] = initial[k];
        if (count == 0) front = i;
        rear = i; count++;
    }
`:`
    for (int k = 0; k < ${vals.length}; k++) enqueue(initial[k]);
`;
 const action=operation==='insert'? `printf("Insert: %s\\n", enqueue(${x}) ? "OK" : "FULL");`:operation==='insertFront'&&deque?`printf("Insert: %s\\n", insertFront(${x}) ? "OK" : "FULL");`:operation==='delete'||operation==='deleteRear'? `if (${operation==='deleteRear'&&deque?'deleteRear':'dequeue'}(&out)) printf("Removed %d\\n", out); else puts("EMPTY");`:operation==='search'?`printf("Found index: %d (-1 means absent)\\n", search(${x}));`:operation==='peek'?'if (peek(&out)) printf("Front %d\\n", out); else puts("EMPTY");':'/* Create is complete after initialization and loading. */';
 return head+enq+deq+ends+other+`
int main(void) {
    int initial[] = { ${seed} };
    int out;
    init();${setup}
    display();
    ${action}
    display();
    return 0;
}
`;
}
const api={program};if(typeof module!=='undefined')module.exports=api;else root.MindMapQueueCode=api;
})(globalThis);
