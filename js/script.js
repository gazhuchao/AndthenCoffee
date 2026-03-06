document.getElementById('orderForm').addEventListener('submit', function(e) {
    e.preventDefault();
    let coffee = document.getElementById('coffee').value;
    let name = document.getElementById('name').value;
    alert(`${name}，您的${coffee}订单已提交！`);
});