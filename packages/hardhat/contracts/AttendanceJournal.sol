// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

contract AttendanceJournal {
    address private teacher;
    uint256 private lessonCount;

    struct Lesson {
        uint256 id;
        string title;
        uint256 createdAt;
    }

    mapping(uint256 => Lesson) private lessons;
    mapping(uint256 => mapping(address => uint8)) private marks;

    event AttendanceMarked(uint256 indexed lessonId, address indexed student, bool present);

    modifier onlyTeacher() {
        require(msg.sender == teacher, "Only the teacher");
        _;
    }

    constructor() {
        teacher = msg.sender;
    }

    function createLesson(string memory title) public onlyTeacher returns (uint256) {
        require(bytes(title).length > 0, "Empty title");
        uint256 id = lessonCount + 1;
        lessonCount = id;
        lessons[id] = Lesson(id, title, block.timestamp);
        return id;
    }

    function mark(uint256 lessonId, address student, bool present) public onlyTeacher {
        require(lessonId > 0 && lessonId <= lessonCount, "Unknown lesson");
        require(student != address(0), "Empty student");
        require(marks[lessonId][student] == 0, "Mark already set");
        marks[lessonId][student] = present ? 1 : 2;
        emit AttendanceMarked(lessonId, student, present);
    }

    function overview() public view returns (address teacherAddress, uint256 count) {
        return (teacher, lessonCount);
    }

    function getEntry(uint256 lessonId, address student) public view returns (string memory title, uint256 createdAt, uint8 status) {
        require(lessonId > 0 && lessonId <= lessonCount, "Unknown lesson");
        Lesson memory lesson = lessons[lessonId];
        return (lesson.title, lesson.createdAt, marks[lessonId][student]);
    }
}
