import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

const laneStatuses = {
  backlog: 'backlog',
  inProgress: 'in-progress',
  complete: 'complete',
};
const laneKeys = Object.keys(laneStatuses);

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    const clients = this.getClients();
    this.state = {
      clients: {
        backlog: clients,
        inProgress: [],
        complete: [],
      }
    }
    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    };
  }

  componentDidMount() {
    const containers = laneKeys.map(key => this.swimlanes[key].current);
    this.drake = Dragula(containers, { revertOnSpill: true });

    this.drake.on('drag', (card, source) => {
      this.dragOrigin = { source, next: card.nextElementSibling };
    });
    this.drake.on('drop', this.handleDrop);
    this.drake.on('dragend', () => {
      this.dragOrigin = null;
    });
  }

  componentWillUnmount() {
    this.drake.destroy();
  }

  handleDrop = (card, target, source, sibling) => {
    const from = laneKeys.find(key => this.swimlanes[key].current === source);
    const to = laneKeys.find(key => this.swimlanes[key].current === target);
    const id = card.dataset.id;
    const nextId = sibling && sibling.dataset.id;

    // Dragula has already moved the node. Restore it before React reconciles
    // the old and new lane lists, so only React owns the rendered card order.
    const origin = this.dragOrigin;
    origin.source.insertBefore(card, origin.next);

    this.setState(({ clients }) => {
      const moved = clients[from].find(client => client.id === id);
      const sourceClients = clients[from].filter(client => client.id !== id);
      const targetClients = from === to ? sourceClients : clients[to].slice();
      const index = targetClients.findIndex(client => client.id === nextId);
      targetClients.splice(index === -1 ? targetClients.length : index, 0, {
        ...moved,
        status: laneStatuses[to],
      });

      return {
        clients: { ...clients, [from]: sourceClients, [to]: targetClients },
      };
    });
  };

  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix'],
      ['6','Boehm and Sons','Automated Systematic Paradigm'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude'],
      ['10','Romaguera Inc','Managed Foreground Toolset'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: laneStatuses.backlog,
    }));
  }
  renderSwimlane(name, clients, ref) {
    return (
      <Swimlane name={name} clients={clients} dragulaRef={ref}/>
    );
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane('Backlog', this.state.clients.backlog, this.swimlanes.backlog)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('In Progress', this.state.clients.inProgress, this.swimlanes.inProgress)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('Complete', this.state.clients.complete, this.swimlanes.complete)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
